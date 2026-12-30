#pragma once

#include <audioclient.h>
#include <endpointvolume.h>
#include <mmdeviceapi.h>
#include <wrl/client.h>
#include <algorithm>
#include <chrono>
#include <cmath>
#include <condition_variable>
#include <cstdint>
#include <cstring>
#include <memory>
#include <mutex>
#include <thread>

namespace jelly_audio {
struct Levels {
    float bass=0,mid=0,high=0,level=0;
    uint64_t sequence=0;
    bool available=false;
};

// Same 180 Hz and 2600 Hz Butterworth crossovers as the Electron meter.
// Sum powers per channel so opposite-phase stereo cannot cancel the beat.
class Bands {
    struct Delay { double s1=0,s2=0; };
    struct Channel { Delay low,high; };
    struct Filter {
        static constexpr double damping=1.4142135623730951;
        double g=0,gain=0;
        void tune(double rate,double hz){
            g=std::tan(3.141592653589793*hz/rate);
            gain=1/(1+g*(damping+g));
        }
        double split(double x,Delay& d,double& high) const {
            high=(x-(damping+g)*d.s1-d.s2)*gain;
            const double band=g*high+d.s1,low=g*band+d.s2;
            d.s1=2*band-d.s1;
            d.s2=2*low-d.s2;
            return low;
        }
    } bass,treble;
    std::unique_ptr<Channel[]> state;
    unsigned channels=0,width=0;
    bool floating=false;
    double power[4]={};
    uint64_t count=0;

    double sample(const BYTE* p) const {
        if(floating){
            float value;
            std::memcpy(&value,p,sizeof(value));
            return std::isfinite(value)?std::clamp(value,-1.f,1.f):0;
        }
        // Left-align signed little-endian PCM (including packed 24-bit samples).
        int32_t value=0;
        std::memcpy(reinterpret_cast<BYTE*>(&value)+4-width,p,width);
        return value/2147483648.0;
    }
public:
    bool init(const WAVEFORMATEX& f){
        WORD tag=f.wFormatTag;
        if(tag==WAVE_FORMAT_EXTENSIBLE){
            if(f.cbSize<sizeof(WAVEFORMATEXTENSIBLE)-sizeof(WAVEFORMATEX))return false;
            const auto& id=reinterpret_cast<const WAVEFORMATEXTENSIBLE&>(f).SubFormat;
            if(id==KSDATAFORMAT_SUBTYPE_PCM)tag=WAVE_FORMAT_PCM;
            else if(id==KSDATAFORMAT_SUBTYPE_IEEE_FLOAT)tag=WAVE_FORMAT_IEEE_FLOAT;
        }
        const unsigned bits=f.wBitsPerSample;
        floating=tag==WAVE_FORMAT_IEEE_FLOAT&&bits==32;
        const bool pcm=tag==WAVE_FORMAT_PCM&&(bits==16||bits==24||bits==32);
        if((!floating&&!pcm)||!f.nChannels||f.nSamplesPerSec<8000||
           f.nBlockAlign*8u!=f.nChannels*bits)return false;
        channels=f.nChannels;width=bits/8;
        bass.tune(f.nSamplesPerSec,180);
        treble.tune(f.nSamplesPerSec,2600);
        state.reset(new(std::nothrow) Channel[channels]);
        return !!state;
    }
    void add(const BYTE* p,UINT32 frames,DWORD flags){
        if(flags&(AUDCLNT_BUFFERFLAGS_SILENT|AUDCLNT_BUFFERFLAGS_DATA_DISCONTINUITY))
            std::fill_n(state.get(),channels,Channel{});
        count+=uint64_t(frames)*channels;
        if(flags&AUDCLNT_BUFFERFLAGS_SILENT)return;
        for(UINT32 i=0;i<frames;++i){
            for(unsigned c=0;c<channels;++c,p+=width){
                double rest,hi;
                const double x=sample(p);
                const double low=bass.split(x,state[c].low,rest);
                const double mid=treble.split(rest,state[c].high,hi);
                power[0]+=low*low;power[1]+=mid*mid;power[2]+=hi*hi;power[3]+=x*x;
            }
        }
    }
    Levels take(){
        auto rms=[this](double x){return count?float(std::min(1.0,std::sqrt(x/count))):0.f;};
        Levels v{rms(power[0]),rms(power[1]),rms(power[2]),rms(power[3]),0,true};
        std::fill_n(power,4,0.0);
        count=0;
        return v;
    }
};
} // namespace jelly_audio

// Only the worker touches WASAPI. The UI sees four levels, never audio buffers.
// A generation invalidates in-flight work across rapid pause/resume and recalls.
class PlaybackMeter {
    using Levels=jelly_audio::Levels;
    template<class T> using Ptr=Microsoft::WRL::ComPtr<T>;
    std::thread worker;
    std::mutex guard;
    std::condition_variable wake;
    bool enabled=false,closing=false;
    uint64_t generation=0,stamp=0,peakStamp=0;
    Levels latest,peak;

    void clear(){
        latest={0,0,0,0,latest.sequence+1,false};
        peak={};
    }
    bool current(uint64_t id){
        std::lock_guard lock(guard);
        return id==generation;
    }
    void publish(uint64_t id,Levels v,bool muted){
        std::lock_guard lock(guard);
        if(id!=generation)return;
        if(muted)v.bass=v.mid=v.high=v.level=0;
        v.sequence=latest.sequence+1;
        latest=v;stamp=GetTickCount64();
        // An intervening empty packet must not erase a short, unread onset.
        if(muted||v.level>=peak.level||stamp-peakStamp>50){
            peak=v;peakStamp=stamp;
        }
    }
    struct Output {
        Ptr<IMMDevice> device;
        LPWSTR name=nullptr;
        ~Output(){CoTaskMemFree(name);}
        bool open(IMMDeviceEnumerator* devices){
            return SUCCEEDED(devices->GetDefaultAudioEndpoint(eRender,eMultimedia,&device))&&
                   SUCCEEDED(device->GetId(&name))&&name;
        }
    };
    bool drain(uint64_t id,IAudioCaptureClient* input,jelly_audio::Bands& bands){
        while(current(id)){
            BYTE* data=nullptr;UINT32 frames=0;DWORD flags=0;
            HRESULT hr=input->GetBuffer(&data,&frames,&flags,nullptr,nullptr);
            if(hr==AUDCLNT_S_BUFFER_EMPTY)return true;
            if(FAILED(hr))return false;
            const bool valid=frames&&(data||(flags&AUDCLNT_BUFFERFLAGS_SILENT));
            if(valid)bands.add(data,frames,flags);
            if(FAILED(input->ReleaseBuffer(frames))||!valid)return false;
        }
        return false;
    }
    // Return true on a default-device change to reconnect without the failure delay.
    bool listen(uint64_t id){
        Ptr<IMMDeviceEnumerator> devices;
        Output out;
        Ptr<IAudioClient> client;
        Ptr<IAudioCaptureClient> input;
        Ptr<IAudioEndpointVolume> volume;
        if(FAILED(CoCreateInstance(__uuidof(MMDeviceEnumerator),nullptr,CLSCTX_ALL,IID_PPV_ARGS(&devices)))||
           !out.open(devices.Get())||
           FAILED(out.device->Activate(__uuidof(IAudioClient),CLSCTX_ALL,nullptr,&client)))return false;
        WAVEFORMATEX* raw=nullptr;
        if(FAILED(client->GetMixFormat(&raw)))return false;
        std::unique_ptr<WAVEFORMATEX,decltype(&CoTaskMemFree)> format(raw,CoTaskMemFree);
        jelly_audio::Bands bands;
        if(!raw||!bands.init(*raw)||!current(id)||
           FAILED(client->Initialize(AUDCLNT_SHAREMODE_SHARED,AUDCLNT_STREAMFLAGS_LOOPBACK,
                                     1000000,0,raw,nullptr))||
           FAILED(client->GetService(IID_PPV_ARGS(&input))))return false;
        out.device->Activate(__uuidof(IAudioEndpointVolume),CLSCTX_ALL,nullptr,&volume);
        if(!current(id)||FAILED(client->Start()))return false;
        bool changed=false;
        auto nextCheck=GetTickCount64()+1000;
        for(;;){
            std::unique_lock lock(guard);
            if(wake.wait_for(lock,std::chrono::milliseconds(30),[&]{return generation!=id;}))break;
            lock.unlock();
            if(GetTickCount64()>=nextCheck){
                Output next;
                if(!next.open(devices.Get()))break;
                if(wcscmp(next.name,out.name)){changed=true;break;}
                nextCheck=GetTickCount64()+1000;
            }
            if(!drain(id,input.Get(),bands))break;
            // Hardware mute can be applied downstream of the playback mix.
            BOOL mute=FALSE;float gain=1.f;
            const bool muted=volume&&((SUCCEEDED(volume->GetMute(&mute))&&mute)||
                (SUCCEEDED(volume->GetMasterVolumeLevelScalar(&gain))&&gain<=0));
            publish(id,bands.take(),muted);
        }
        client->Stop();
        return changed;
    }
    void run(){
        std::unique_lock lock(guard);
        for(;;){
            wake.wait(lock,[this]{return closing||enabled;});
            if(closing)return;
            const auto id=generation;
            lock.unlock();
            bool changed=false;
            if(SUCCEEDED(CoInitializeEx(nullptr,COINIT_MULTITHREADED))){
                changed=listen(id);
                CoUninitialize();
            }
            lock.lock();
            if(generation!=id)continue;
            clear();
            if(!changed)wake.wait_for(lock,std::chrono::seconds(1),[&]{return generation!=id;});
        }
    }
public:
    void start(){
        std::lock_guard lock(guard);
        if(enabled)return;
        if(!worker.joinable()){
            try{worker=std::thread(&PlaybackMeter::run,this);}
            catch(...){return;}
        }
        enabled=true;++generation;
        wake.notify_one();
    }
    void stop(){
        std::lock_guard lock(guard);
        if(!enabled)return;
        enabled=false;++generation;clear();
        wake.notify_one();
    }
    Levels read(){
        std::lock_guard lock(guard);
        const auto now=GetTickCount64();
        if(latest.available&&now-stamp>200)clear();
        if(peak.level>latest.level&&now-peakStamp<=50){
            peak.sequence=latest.sequence;
            latest=peak;
        }
        peak={};
        return latest;
    }
    ~PlaybackMeter(){
        {
            std::lock_guard lock(guard);
            closing=true;++generation;
            wake.notify_one();
        }
        if(worker.joinable())worker.join();
    }
};
