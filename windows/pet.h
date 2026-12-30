#pragma once
// A layered tool window. Only non-zero alpha pixels participate in hit testing.
constexpr int PX=88,PY=108,TagW=248,TagH=124;
constexpr UINT FrameBytes=(PX*PY+TagW*TagH)*4;
constexpr UINT FrameTimer=8,WaitTimer=9;
static HWND pet=nullptr;
static bool outside=false, waiting=false, named=false, placed=false;
static POINT center{}, pressAt{}, dragStart{};
static bool pressed=false, moved=false;
static ULONGLONG pressTime=0, linger=0, sentAt=0;
static UINT dpi=96;
static PlaybackMeter meter;
static bool musicTrip=false,rhythmEnabled=true;
static uint64_t lastSequence=0;
static ULONGLONG lastSound=0;

static bool plainKey(LPARAM flags){
    return !(flags&(1L<<30))&&GetKeyState(VK_CONTROL)>=0&&GetKeyState(VK_MENU)>=0&&
        GetKeyState(VK_SHIFT)>=0&&GetKeyState(VK_LWIN)>=0&&GetKeyState(VK_RWIN)>=0;
}
static void applyRhythm(){
    lastSequence=lastSound=0;
    const bool active=musicTrip&&rhythmEnabled;
    if(active)meter.start();else meter.stop();
    SetTimer(room,FrameTimer,active?25:80,nullptr);
}
static void toggleRhythm(){
    if(!outside||!musicTrip||!IsWindowVisible(pet)||pressed)return;
    rhythmEnabled=!rhythmEnabled;
    applyRhythm();
}
static HDC dibDC=nullptr;
static HBITMAP dib=nullptr;
static HGDIOBJ originalBmp=nullptr;
static DWORD *dest=nullptr;
static int dibW=0,dibH=0;

static void freeDib(){
    if(dibDC&&originalBmp) SelectObject(dibDC,originalBmp);
    if(dib)DeleteObject(dib);
    if(dibDC)DeleteDC(dibDC);
    dib=nullptr;dibDC=nullptr;dest=nullptr;originalBmp=nullptr;
}
static bool allocDib(){
    int w=MulDiv(PX*2,dpi,96),h=MulDiv(PY*2,dpi,96);
    if(dest&&dibW==w&&dibH==h)return true;
    freeDib();
    dibW=w;dibH=h;
    BITMAPINFO info={};
    auto& header=info.bmiHeader;
    header.biSize=sizeof(header);header.biWidth=w;header.biHeight=-h;
    header.biPlanes=1;header.biBitCount=32;header.biCompression=BI_RGB;
    dibDC=CreateCompatibleDC(nullptr);
    dib=CreateDIBSection(dibDC,&info,DIB_RGB_COLORS,reinterpret_cast<void**>(&dest),nullptr,0);
    if(!dib||!dibDC||!dest)return false;
    originalBmp=SelectObject(dibDC,dib);
    return true;
}
static RECT work(POINT p){
    MONITORINFO mi={sizeof(mi)};
    GetMonitorInfoW(MonitorFromPoint(p,MONITOR_DEFAULTTONEAREST),&mi);
    return mi.rcWork;
}
static POINT anchor(){
    // Centre stays at the pet's body even when the name tag appears.
    RECT r=work(center);
    int yOffset=dibH*67/PY;
    center.x=std::clamp<LONG>(center.x,r.left+dibW/2,std::max<LONG>(r.left+dibW/2,r.right-dibW/2));
    center.y=std::clamp<LONG>(center.y,r.top+yOffset,std::max<LONG>(r.top+yOffset,r.bottom-dibH+yOffset));
    return {center.x-dibW/2,center.y-yOffset};
}
static DWORD bgra(DWORD v){
    // Canvas stores straight RGBA. UpdateLayeredWindow requires premultiplied BGRA.
    unsigned a=v>>24;
    if(!a)return 0;
    if(a==255)return (v&0xff00ff00)|((v&255)<<16)|((v>>16)&255);
    return (a<<24)|((((v&255)*a+127)/255)<<16)|(((((v>>8)&255)*a+127)/255)<<8)|
        ((((v>>16)&255)*a+127)/255);
}
static bool drawPet(){
    BYTE* bytes=nullptr;
    if(!shared||FAILED(shared->get_Buffer(&bytes))||!bytes||!allocDib())return false;
    const auto* src=reinterpret_cast<const DWORD*>(bytes);
    const int tagW=dibW*62/PX,tagH=dibH*31/PY,left=(dibW-tagW)/2;
    GdiFlush();
    for(int y=0;y<dibH;y++){
        const auto* row=src+(y*PY/dibH)*PX;
        for(int x=0;x<dibW;x++){
            DWORD pixel=row[x*PX/dibW];
            if(named&&y<tagH&&x>=left&&x<left+tagW)
                pixel=src[PX*PY+(y*TagH/tagH)*TagW+((x-left)*TagW/tagW)];
            dest[y*dibW+x]=bgra(pixel);
        }
    }
    BLENDFUNCTION blend={AC_SRC_OVER,0,255,AC_SRC_ALPHA};
    SIZE size={dibW,dibH};
    POINT pos=anchor(),zero={};
    return !!UpdateLayeredWindow(pet,nullptr,&pos,&size,dibDC,&zero,0,&blend,ULW_ALPHA);
}
static void newTrip(bool dropped,bool fromKey){
    if(outside)return;
    musicTrip=fromKey&&!dropped;
    if(dropped)GetCursorPos(&center);
    else if(!placed){
        RECT r={};GetWindowRect(room,&r);
        POINT middle={(r.left+r.right)/2,(r.top+r.bottom)/2};
        RECT area=work(middle);
        int n=MulDiv(155,GetDpiForWindow(room),96);
        center={area.right-n,area.bottom-n};
    }
    // The hidden pet may be on a different monitor from the room or the drop point.
    if(MonitorFromWindow(pet,MONITOR_DEFAULTTONEAREST)!=MonitorFromPoint(center,MONITOR_DEFAULTTONEAREST)){
        RECT area=work(center);
        SetWindowPos(pet,nullptr,area.left,area.top,0,0,SWP_NOSIZE|SWP_NOZORDER|SWP_NOACTIVATE);
    }
    dpi=GetDpiForWindow(pet);
    placed=true;named=pressed=moved=false;linger=0;
    outside=waiting=true;sentAt=GetTickCount64();
    SetTimer(room,FrameTimer,80,nullptr);
}
static void returnToRoom(){
    if(!outside)return;
    meter.stop();musicTrip=false;
    outside=waiting=false;pressed=false;linger=0;
    KillTimer(room,FrameTimer);
    if(GetCapture()==pet)ReleaseCapture();
    // Switch focus before hiding the active window, or Windows may activate
    // the application underneath and the next D won't reach the room.
    if(IsIconic(room))ShowWindow(room,SW_RESTORE);
    SetForegroundWindow(room);
    if(controller)controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
    ShowWindow(pet,SW_HIDE);
}
static void requestHome(){
    if(!outside)return;
    if(web)web->PostWebMessageAsString(L"home");
    returnToRoom();
}
static void onFrame(bool withName){
    if(!outside||!waiting)return;
    waiting=false;named=withName;
    if(!drawPet()){requestHome();return;}
    if(!IsWindowVisible(pet)){
        ShowWindow(pet,SW_SHOW);
        SetForegroundWindow(pet);
        ShowWindow(room,SW_SHOWMINNOACTIVE);
        if(musicTrip)applyRhythm();
    }
}
static void tickPet(){
    if(!outside||!web)return;
    auto ms=GetTickCount64();
    if(waiting){
        if(ms-sentAt>4000)requestHome();
        return;
    }
    const bool showName=(pressed&&!moved&&ms-pressTime>=5000)||ms<linger;
    const wchar_t* status=musicTrip?L"paused":L"quiet";
    wchar_t levels[128]=L"null";
    if(musicTrip&&rhythmEnabled){
        const auto v=meter.read();
        status=v.available?L"on":L"unavailable";
        const bool fresh=v.available&&v.sequence!=lastSequence;
        if(fresh&&v.level>0.0005f)lastSound=ms;
        // Poll even in silence, but only paint at the dance rate during a
        // sound and its release. No-device retries use the idle paint rate.
        if(!pressed&&!showName&&ms-lastSound>600&&ms-sentAt<75)return;
        if(fresh&&!pressed&&!showName)
            swprintf_s(levels,L"{\"bass\":%.7f,\"mid\":%.7f,\"high\":%.7f,\"level\":%.7f}",
                       v.bass,v.mid,v.high,v.level);
        lastSequence=v.sequence;
    }
    wchar_t frame[256];
    swprintf_s(frame,L"{\"tick\":\"%s\",\"audio\":\"%s\",\"levels\":%s}",
               showName?L"name":pressed?L"hold":L"frame",status,levels);
    waiting=true;sentAt=ms;
    if(FAILED(web->PostWebMessageAsJson(frame)))requestHome();
}
static POINT pointerPos(HWND hwnd,LPARAM lp){
    POINT p={GET_X_LPARAM(lp),GET_Y_LPARAM(lp)};
    ClientToScreen(hwnd,&p);
    return p;
}
static LRESULT CALLBACK petProc(HWND hwnd,UINT msg,WPARAM wp,LPARAM lp){
    switch(msg){
    case WM_ERASEBKGND:return 1;
    case WM_DPICHANGED:
        dpi=HIWORD(wp);if(outside&&!waiting)drawPet();return 0;
    case WM_LBUTTONDOWN:
        pressAt=pointerPos(hwnd,lp);dragStart=center;pressTime=GetTickCount64();
        pressed=true;moved=false;linger=0;SetCapture(hwnd);return 0;
    case WM_MOUSEMOVE:
        if(pressed&&(wp&MK_LBUTTON)){
            auto p=pointerPos(hwnd,lp);
            int dx=p.x-pressAt.x,dy=p.y-pressAt.y;
            if(!moved&&abs(dx)+abs(dy)<MulDiv(5,dpi,96))return 0;
            moved=true;center={dragStart.x+dx,dragStart.y+dy};
            const auto pos=anchor();
            SetWindowPos(hwnd,nullptr,pos.x,pos.y,0,0,SWP_NOSIZE|SWP_NOZORDER|SWP_NOACTIVATE);
        }
        return 0;
    case WM_LBUTTONUP:
        if(pressed&&!moved&&GetTickCount64()-pressTime>=5000)linger=GetTickCount64()+3000;
        pressed=false;ReleaseCapture();return 0;
    case WM_CAPTURECHANGED:pressed=false;return 0;
    case WM_LBUTTONDBLCLK:
    case WM_CLOSE:requestHome();return 0;
    case WM_KEYDOWN:
        if(!pressed&&plainKey(lp)){
            if(wp=='D'||wp==VK_ESCAPE)requestHome();
            else if(wp=='R')toggleRhythm();
        }
        return 0;
    }
    return DefWindowProcW(hwnd,msg,wp,lp);
}
