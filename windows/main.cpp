#define NOMINMAX
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <windowsx.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <shellapi.h>
#include <objidl.h>
#include <wrl.h>
#include <string>
#include <vector>
#include <algorithm>
#include <cstdint>
#include <cwchar>
#include <WebView2.h>
#include "audio.h"

using Microsoft::WRL::ComPtr;
using Microsoft::WRL::Callback;
static ComPtr<ICoreWebView2Environment> env;
static ComPtr<ICoreWebView2Controller> controller;
static ComPtr<ICoreWebView2> web;
static ComPtr<ICoreWebView2SharedBuffer> shared;
static std::vector<BYTE> html;
static HWND room=nullptr;
static bool preview=false,ready=false;
static LPCWSTR errorText=nullptr;
static void fail(LPCWSTR detail){
    if(!errorText){errorText=detail;PostMessageW(room,WM_CLOSE,0,0);}
}
#include "pet.h"
#include "browser.h"

static constexpr UINT Recall=WM_APP+15;
static LRESULT CALLBACK roomProc(HWND hwnd,UINT msg,WPARAM wp,LPARAM lp){
    switch(msg){
    case WM_SIZE:sizeView();return 0;
    case WM_MOVE:if(controller)controller->NotifyParentWindowPositionChanged();return 0;
    case WM_GETMINMAXINFO:{
        auto* opt=reinterpret_cast<MINMAXINFO*>(lp);
        opt->ptMinTrackSize={360,320};return 0;
    }
    case WM_DPICHANGED:{
        auto* r=reinterpret_cast<RECT*>(lp);
        SetWindowPos(hwnd,nullptr,r->left,r->top,r->right-r->left,r->bottom-r->top,SWP_NOZORDER|SWP_NOACTIVATE);return 0;
    }
    case WM_SETFOCUS:
        if(controller)controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        return 0;
    case WM_TIMER:
        if(wp==FrameTimer)tickPet();
        if(wp==WaitTimer&&!ready)fail(L"小屋加载超时。请确认 WebView2 可用并且 index.html 版本正确。");
        return 0;
    case Recall:
        if(outside)requestHome();
        if(IsIconic(hwnd))ShowWindow(hwnd,SW_RESTORE);
        SetForegroundWindow(hwnd);return 0;
    case WM_CLOSE:
        KillTimer(hwnd,FrameTimer);KillTimer(hwnd,WaitTimer);
        meter.stop();
        if(pet)DestroyWindow(pet);
        if(controller)controller->Close();
        shared.Reset();web.Reset();controller.Reset();env.Reset();
        freeDib();DestroyWindow(hwnd);return 0;
    case WM_DESTROY:PostQuitMessage(0);return 0;
    }
    return DefWindowProcW(hwnd,msg,wp,lp);
}
static int warning(const wchar_t* s){
    MessageBoxW(nullptr,s,L"一颗小冻 · 轻量桌宠",MB_ICONWARNING|MB_OK);
    return 1;
}
static bool readRoom(){
    wchar_t buf[32768]={};
    auto n=GetModuleFileNameW(nullptr,buf,ARRAYSIZE(buf));
    if(!n||n==ARRAYSIZE(buf))return false;
    std::wstring path(buf,n);
    path.resize(path.find_last_of(L'\\')+1);
    HANDLE f=CreateFileW((path+L"index.html").c_str(),GENERIC_READ,FILE_SHARE_READ,nullptr,OPEN_EXISTING,FILE_ATTRIBUTE_NORMAL,nullptr);
    if(f==INVALID_HANDLE_VALUE)return false;
    LARGE_INTEGER len={};DWORD read=0;
    if(GetFileSizeEx(f,&len)&&len.QuadPart>0&&len.QuadPart<=16*1024*1024){
        html.resize(static_cast<size_t>(len.QuadPart));
        if(!ReadFile(f,html.data(),(DWORD)html.size(),&read,nullptr))read=0;
    }
    CloseHandle(f);return read&&read==html.size();
}
int WINAPI wWinMain(HINSTANCE h,HINSTANCE,LPWSTR args,int){
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    preview=wcscmp(args,L"--demo")==0;
    const wchar_t* cls=preview?L"OneJellyLite.Preview":L"OneJellyLite.Room";
    const wchar_t* pcls=preview?L"OneJellyLite.PreviewPet":L"OneJellyLite.Pet";
    HANDLE mutex=CreateMutexW(nullptr,FALSE,preview?L"Local\\OneJellyLitePreview":L"Local\\OneJellyLiteRoom");
    if(mutex&&GetLastError()==ERROR_ALREADY_EXISTS){
        auto previous=FindWindowW(cls,nullptr);
        if(previous){SetForegroundWindow(previous);PostMessageW(previous,Recall,0,0);}
        CloseHandle(mutex);return 0;
    }
    if(!readRoom())return warning(L"请将原版 index.html 与 OneJellyLite.exe 放在同一目录。");
    if(FAILED(CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED)))return warning(L"Windows 窗口组件初始化失败。");
    PWSTR folder=nullptr;
    if(FAILED(SHGetKnownFolderPath(FOLDERID_LocalAppData,0,nullptr,&folder)))return warning(L"找不到本地用户目录。");
    std::wstring profile=std::wstring(folder)+L"\\OneJellyLite";
    CoTaskMemFree(folder);CreateDirectoryW(profile.c_str(),nullptr);
    profile+=preview?L"\\Preview":L"\\Profile";
    WNDCLASSEXW w={};w.cbSize=sizeof(w);w.lpfnWndProc=roomProc;w.hInstance=h;
    w.hCursor=LoadCursorW(nullptr,IDC_ARROW);w.hIcon=LoadIconW(nullptr,IDI_APPLICATION);
    w.lpszClassName=cls;w.hbrBackground=CreateSolidBrush(RGB(195,233,234));
    if(!RegisterClassExW(&w))return warning(L"不能注册小屋窗口。");
    w.lpszClassName=pcls;w.hbrBackground=nullptr;w.lpfnWndProc=petProc;w.style=CS_DBLCLKS;
    w.hCursor=LoadCursorW(nullptr,IDC_HAND);
    if(!RegisterClassExW(&w))return warning(L"不能注册小冻窗口。");
    RECT r=work({0,0});auto sys=GetDpiForSystem();
    LONG width=std::min<LONG>(r.right-r.left,MulDiv(1030,sys,96));
    LONG height=std::min<LONG>(r.bottom-r.top,MulDiv(748,sys,96));
    room=CreateWindowExW(0,cls,L"一颗小冻",WS_OVERLAPPEDWINDOW|WS_CLIPCHILDREN,
        (r.left+r.right-width)/2,(r.top+r.bottom-height)/2,width,height,nullptr,nullptr,h,nullptr);
    pet=CreateWindowExW(WS_EX_LAYERED|WS_EX_TOOLWINDOW|WS_EX_TOPMOST,pcls,L"小冻",WS_POPUP,0,0,176,216,nullptr,nullptr,h,nullptr);
    if(!room||!pet)return warning(L"窗口创建失败。");
    ShowWindow(room,SW_SHOW);UpdateWindow(room);
    SetTimer(room,WaitTimer,30000,nullptr);
    HRESULT hr=CreateCoreWebView2EnvironmentWithOptions(nullptr,profile.c_str(),nullptr,
      Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(onEnvironment).Get());
    if(FAILED(hr))fail(L"需要 Microsoft Edge WebView2 运行时，请安装或修复后再打开。");
    MSG m={};
    while(GetMessageW(&m,nullptr,0,0)>0){TranslateMessage(&m);DispatchMessageW(&m);}
    CoUninitialize();if(mutex)CloseHandle(mutex);
    return errorText?warning(errorText):0;
}
