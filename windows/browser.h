#pragma once
// The virtual origin is stable when the program is moved to another directory.
// Only the sibling index.html is exposed. Never map a real directory to the view.
static constexpr wchar_t RoomURL[]=L"https://onejelly.invalid/index.html";
#include "bridge.h"
static bool trusted(LPCWSTR s){return s&&wcscmp(s,RoomURL)==0;}
// WebView2 routes typing to its own process. Install this before any page
// script so a bare postMessage or a synthetic keyboard event cannot opt in.
static std::wstring keyTag;
static wchar_t pendingKey=0;
static ULONGLONG keyAt=0;
static HRESULT navigateRoom(HRESULT hr,LPCWSTR){
    if(FAILED(hr))keyTag.clear(); // keep quiet mode available
    if(web&&FAILED(web->Navigate(RoomURL)))fail(L"不能打开本地 index.html。");
    return S_OK;
}
static void loadRoom(){
    GUID id={};wchar_t tag[40]={};
    if(FAILED(CoCreateGuid(&id))||!StringFromGUID2(id,tag,ARRAYSIZE(tag))){
        navigateRoom(E_FAIL,nullptr);return;
    }
    keyTag=tag;
    std::wstring guard=L"((tag)=>{";
    guard+=LR"js(
      if(window!==window.top)return
      const api=window.chrome.webview,send=api.postMessage.bind(api)
      window.addEventListener('keydown',e=>{
        if(!e.isTrusted||e.repeat||e.isComposing||e.keyCode===229||
           e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||
           e.target?.isContentEditable||e.target?.matches?.('input,textarea,select'))return
        if(e.code==='KeyR')send(tag+'R')
        else if(e.code==='KeyD'||e.key?.toLowerCase()==='d')send(tag+'D')
      },true)
    })(')js";
    guard+=keyTag+L"')";
    if(FAILED(web->AddScriptToExecuteOnDocumentCreated(guard.c_str(),
        Callback<ICoreWebView2AddScriptToExecuteOnDocumentCreatedCompletedHandler>(navigateRoom).Get())))
        navigateRoom(E_FAIL,nullptr);
}
static HRESULT onResource(ICoreWebView2*,ICoreWebView2WebResourceRequestedEventArgs* args){
    ComPtr<ICoreWebView2WebResourceRequest> req;
    if(FAILED(args->get_Request(&req)))return E_FAIL;
    LPWSTR url=nullptr;req->get_Uri(&url);
    const bool match=trusted(url);CoTaskMemFree(url);
    ComPtr<IStream> data;
    if(match)data.Attach(SHCreateMemStream(html.data(),static_cast<UINT>(html.size())));
    ComPtr<ICoreWebView2WebResourceResponse> response;
    HRESULT hr=env->CreateWebResourceResponse(data.Get(),data?200:403,data?L"OK":L"Denied",
        L"Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff",&response);
    if(FAILED(hr))return hr;
    return args->put_Response(response.Get());
}
static HRESULT onMessage(ICoreWebView2*,ICoreWebView2WebMessageReceivedEventArgs* args){
    LPWSTR uri=nullptr;args->get_Source(&uri);
    bool ok=trusted(uri);CoTaskMemFree(uri);
    if(!ok)return S_OK;
    LPWSTR raw=nullptr;
    if(FAILED(args->TryGetWebMessageAsString(&raw))||!raw)return S_OK;
    const std::wstring s(raw);CoTaskMemFree(raw);
    if(s==L"ready"){
        KillTimer(room,WaitTimer);ready=true;
        SetWindowTextW(room,L"一颗小冻 · 2.12.8");
        controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
    }else if(s==L"failed")fail(L"小冻绘制失败，请确认 index.html 是兼容的 2.12.8 版本。");
    else if(ready){
        if(!keyTag.empty()&&s.size()==keyTag.size()+1&&s.compare(0,keyTag.size(),keyTag)==0){
            pendingKey=s.back();keyAt=GetTickCount64();
        }else if(s==L"frame"||s==L"named")onFrame(s==L"named");
        else{
            const auto key=GetTickCount64()-keyAt<1000?pendingKey:0;
            pendingKey=0;
            if(s==L"home")returnToRoom();
            else if(s==L"music"||s==L"out"||s==L"drop")newTrip(s==L"drop",s==L"music"&&key=='D');
            else if(s==L"toggle"&&key=='R')toggleRhythm();
        }
    }
    return S_OK;
}
static HRESULT connected(HRESULT hr,LPCWSTR result){
    if(FAILED(hr)||!result||wcscmp(result,L"\"loaded\"")){
        fail(L"这个 index.html 缺少兼容的小窗接口，请使用随附的原版文件。");return S_OK;
    }
    ComPtr<ICoreWebView2Environment12> buffers;
    ComPtr<ICoreWebView2_17> target;
    if(FAILED(env.As(&buffers))||FAILED(web.As(&target))||
       FAILED(buffers->CreateSharedBuffer(FrameBytes,&shared))||
       FAILED(target->PostSharedBufferToScript(shared.Get(),COREWEBVIEW2_SHARED_BUFFER_ACCESS_READ_WRITE,
          preview?L"{\"preview\":true}":L"{\"preview\":false}"))){
        fail(L"共享画布初始化失败，请更新 Microsoft Edge WebView2 运行时。");
    }
    return S_OK;
}
static HRESULT onLoaded(ICoreWebView2* view,ICoreWebView2NavigationCompletedEventArgs* args){
    BOOL ok=FALSE;args->get_IsSuccess(&ok);
    if(ready)return S_OK;
    LPWSTR uri=nullptr;view->get_Source(&uri);
    bool valid=trusted(uri);CoTaskMemFree(uri);
    if(!valid||!ok){fail(L"本地小屋页面没有载入成功。");return S_OK;}
    if(FAILED(view->ExecuteScript(RoomBridge,Callback<ICoreWebView2ExecuteScriptCompletedHandler>(connected).Get())))
        fail(L"无法载入桌宠接口。");
    return S_OK;
}
static void sizeView(){
    if(!controller)return;
    const bool minimized=!!IsIconic(room);
    static bool low=false;
    if(minimized!=low){
        ComPtr<ICoreWebView2_19> v;
        if(SUCCEEDED(web.As(&v)))v->put_MemoryUsageTargetLevel(minimized?
            COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW:COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL);
        low=minimized;
    }
    if(minimized){controller->put_IsVisible(FALSE);return;}
    RECT rect={};GetClientRect(room,&rect);
    controller->put_Bounds(rect);controller->put_IsVisible(TRUE);
}
static HRESULT onController(HRESULT hr,ICoreWebView2Controller* value){
    if(FAILED(hr)||!value){fail(L"无法创建 WebView2 窗口。");return S_OK;}
    controller=value;
    if(FAILED(value->get_CoreWebView2(&web))){fail(L"无法获取小屋页面。");return S_OK;}
    ComPtr<ICoreWebView2Settings> settings;
    if(SUCCEEDED(web->get_Settings(&settings))){
        settings->put_AreDevToolsEnabled(FALSE);
        settings->put_AreDefaultContextMenusEnabled(FALSE);
        settings->put_AreDefaultScriptDialogsEnabled(FALSE);
        settings->put_IsStatusBarEnabled(FALSE);
        settings->put_IsZoomControlEnabled(FALSE);
        settings->put_AreHostObjectsAllowed(FALSE);
        settings->put_IsWebMessageEnabled(TRUE);
        ComPtr<ICoreWebView2Settings3> s3;
        if(SUCCEEDED(settings.As(&s3)))s3->put_AreBrowserAcceleratorKeysEnabled(FALSE);
    }
    ComPtr<ICoreWebView2Controller4> c4;
    if(SUCCEEDED(controller.As(&c4)))c4->put_AllowExternalDrop(FALSE);
    ComPtr<ICoreWebView2Controller2> c2;
    if(SUCCEEDED(controller.As(&c2)))c2->put_DefaultBackgroundColor({255,195,233,234});
    EventRegistrationToken token={};
    web->add_NewWindowRequested(Callback<ICoreWebView2NewWindowRequestedEventHandler>(
       [](ICoreWebView2*,ICoreWebView2NewWindowRequestedEventArgs* a){return a->put_Handled(TRUE);}).Get(),&token);
    web->add_PermissionRequested(Callback<ICoreWebView2PermissionRequestedEventHandler>(
       [](ICoreWebView2*,ICoreWebView2PermissionRequestedEventArgs* a){return a->put_State(COREWEBVIEW2_PERMISSION_STATE_DENY);}).Get(),&token);
    web->add_ProcessFailed(Callback<ICoreWebView2ProcessFailedEventHandler>(
       [](ICoreWebView2*,ICoreWebView2ProcessFailedEventArgs* a){
           COREWEBVIEW2_PROCESS_FAILED_KIND kind={};a->get_ProcessFailedKind(&kind);
           if(kind==COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED||kind==COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED)
               fail(L"WebView2 进程已退出，请重新打开小屋。");
           return S_OK;
       }).Get(),&token);
    if(FAILED(web->add_NavigationStarting(Callback<ICoreWebView2NavigationStartingEventHandler>(
       [](ICoreWebView2*,ICoreWebView2NavigationStartingEventArgs* a){
           LPWSTR uri=nullptr;a->get_Uri(&uri);bool ok=!ready&&trusted(uri);CoTaskMemFree(uri);
           return a->put_Cancel(!ok);
       }).Get(),&token))||
       FAILED(web->AddWebResourceRequestedFilter(L"*",COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL))||
       FAILED(web->add_WebResourceRequested(Callback<ICoreWebView2WebResourceRequestedEventHandler>(onResource).Get(),&token))||
       FAILED(web->add_WebMessageReceived(Callback<ICoreWebView2WebMessageReceivedEventHandler>(onMessage).Get(),&token))||
       FAILED(web->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(onLoaded).Get(),&token))){
        fail(L"无法建立本地页面连接。");return S_OK;
    }
    sizeView();
    loadRoom();
    return S_OK;
}
static HRESULT onEnvironment(HRESULT hr,ICoreWebView2Environment* value){
    if(FAILED(hr)||!value){fail(L"无法启动 WebView2。请检查运行时和用户目录的写入权限。");return S_OK;}
    env=value;
    if(FAILED(env->CreateCoreWebView2Controller(room,
        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(onController).Get())))
        fail(L"无法创建 WebView2 控件。");
    return S_OK;
}
