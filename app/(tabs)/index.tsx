import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from "react";
import { Alert, Modal, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { WebView } from "react-native-webview";

const INJECTED_CONSOLE_BRIDGE = `
(function() {
  function wrap(type){
    var orig = console[type];
    console[type] = function(){
      try { window.ReactNativeWebView.postMessage(JSON.stringify({source:'webview', type, args:[].slice.call(arguments)})); } catch(e){}
      if (orig) try { orig.apply(console, arguments); } catch(_){}
    };
  }
  ['log','info','warn','error','debug'].forEach(wrap);
  window.addEventListener('error', function(e){
    try { window.ReactNativeWebView.postMessage(JSON.stringify({source:'webview', type:'uncaught', message:e.message, stack:(e.error && e.error.stack)||null })); } catch(_){}
  });
})();true;`;

const INJECTED_NETWORK_BRIDGE = `
(function(){
  var origFetch = window.fetch;
  window.fetch = function(){
    var url = arguments[0] && (arguments[0].url || arguments[0]);
    var start = Date.now();
    return origFetch.apply(this, arguments).then(function(res){
      try { window.ReactNativeWebView.postMessage(JSON.stringify({source:'webview', type:'fetch', url:url, status:res.status, duration:Date.now()-start })); } catch(_){}
      return res;
    }).catch(function(err){
      try { window.ReactNativeWebView.postMessage(JSON.stringify({source:'webview', type:'fetch-error', url:url, message:String(err)})); } catch(_){}
      throw err;
    });
  };
})();true;`;


const INJECTED_BRIDGE = `
  (function() {
    // Android Bridge
    window.AndroidBridge = {
      goToFull: function(url) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'goToFull', url: url }));
      },
      closeFull: function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'closeFull' }));
      }
    };

    // iOS Bridge (Next.js จะเรียก window.webkit.messageHandlers.goToFull.postMessage)
    window.webkit = window.webkit || {};
    window.webkit.messageHandlers = window.webkit.messageHandlers || {};
    window.webkit.messageHandlers.goToFull = {
      postMessage: function(data) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'goToFull', url: data.url }));
      }
    };
    window.webkit.messageHandlers.closeFull = {
      postMessage: function(data) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'closeFull' }));
      }
    };
  })();
  true;
`;

const INJECTED_LOCALSTORAGE_BRIDGE = `
(function() {
  // Wrap localStorage methods to log changes
  const origSetItem = localStorage.setItem;
  const origRemoveItem = localStorage.removeItem;
  const origClear = localStorage.clear;

  localStorage.setItem = function(key, value) {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      source: 'webview',
      type: 'localStorage-setItem',
      key: key,
      value: value
    }));
    return origSetItem.apply(this, arguments);
  };

  localStorage.removeItem = function(key) {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      source: 'webview',
      type: 'localStorage-removeItem',
      key: key
    }));
    return origRemoveItem.apply(this, arguments);
  };

  localStorage.clear = function() {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      source: 'webview',
      type: 'localStorage-clear'
    }));
    return origClear.apply(this, arguments);
  };
})();
true;
`;



export default function LoginScreen() {
  const params = useLocalSearchParams<{ redirectUrl?: string }>();
  console.log("Params : ", params)
  // const redirectUrl = params?.redirectUrl as string | undefined;
  // const redirectUrl = "https://dev-app-shop.hillstate.co.kr/auth/callback";
  const redirectUrl = "http://localhost:9500/auth/callback";
  console.log("redirectUrl :", redirectUrl)
  console.log("Redirect URL:", redirectUrl);
  const webviewRef = useRef<WebView>(null);
  // const [uri, setUri] = useState(redirectUrl || 'https://app-shop.the-h.co.kr/');
  const [uri, setUri] = useState(redirectUrl);
  console.log("URL DEV :", uri)

  useEffect(() => {
    if (redirectUrl) {
      setUri(redirectUrl);
      // webviewRef.current?.reload();
      // setFullScreenUrl(null);
    }
  }, [redirectUrl]);

  const [brandCd, setBrandCd] = useState("THEH");
  const [username, setUsername] = useState("autotest02");
  const [password, setPassword] = useState("qwer1234!");
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const [fullScreenUrl, setFullScreenUrl] = useState<string | null>(null);
  const mainWebviewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const fullScreenRef = useRef<WebView>(null);

  useEffect(() => {
    console.log("Full screen URL changed:", fullScreenUrl);
    fullScreenRef.current?.reload();

  }, [fullScreenUrl]);

  // useEffect(() => {
  //   AsyncStorage.getItem('accessToken').then((token) => {
  //     if (token) setAccessToken(token);
  //   });
  // }, []);


  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Please enter username and password");
      return;
    }

    try {
      setLoading(true);

      // "username": thauto01
      // "password": qwer1234!@

      // "username": httest7
      // "password": qwer1234!

      const response = await fetch("https://dev-api.hdec-home.com/users/v2/anon/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandCd,
          username,
          password,
        }),
      });

      const data = await response.json();
      if (response) {
        // Assuming API response contains token
        const token = data?.accessToken || data?.refreshToken;
        if (token) {
          setAccessToken(token);
        } else {
          Alert.alert("Login Failed...", "No token returned");
        }
      } else {
        Alert.alert("Login Failed...", data.message || "Something went wrong");
      }
    } catch (error) {
      console.error("Error:", error);
      Alert.alert("Error", "Network error, please try again later");
    } finally {
      setLoading(false);
    }
  };

  // useEffect(()=>{
  //   handleLogin()
  // },[])


  const handleWVMessage = (e: any) => {
    const raw = e?.nativeEvent?.data;
    try {
      const payload = JSON.parse(raw);

      if (payload.type === 'goToFull' && payload.url) {
        setFullScreenUrl(payload.url);
      }

      console.log('[WV]', payload);
    } catch (err) {
      console.log('[WV raw]', raw, err);
    }
  };

  console.log(fullScreenUrl)

  if (loading) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Loading...</Text></View>
  }
  console.log('accesssssss', accessToken);

  if (accessToken) {
    // Once logged in, show WebView with token in headers ejk96589
    return (
      <SafeAreaView style={styles.webviewContainer}>
        <View style={{ height: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: '#895129' }}>
          <Text style={{ fontWeight: 'bold', color: '#fff' }}>The-H Header</Text>
        </View>
        {/* http://192.168.201.10:9500/auth/callback */} 
        {/* https://dev-app-shop.the-h.co.kr/auth/callback */}
        <WebView
          ref={mainWebviewRef}
          source={{
            uri: uri,
            headers: { Authorization: `Bearer ${accessToken}` }
          }}
          style={{ flex: 1 }}
          javaScriptEnabled
          injectedJavaScript={INJECTED_CONSOLE_BRIDGE}
          onMessage={handleWVMessage}
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          // injectedJavaScript={INJECTED_CONSOLE_BRIDGE + "\n" + INJECTED_NETWORK_BRIDGE + "\n" + INJECTED_BRIDGE +  "\n" + INJECTED_LOCALSTORAGE_BRIDGE}
          injectedJavaScriptBeforeContentLoaded={INJECTED_BRIDGE}
        />

        {fullScreenUrl && (
          <Modal visible={!!fullScreenUrl} animationType="slide"
            onRequestClose={() => {
              //    Android hardware back button
              console.log("Full screen current:", fullScreenRef.current)
              if (fullScreenRef.current) {
                fullScreenRef.current.goBack();
              } else {
                setFullScreenUrl(null);
              }
            }}

          >
            <SafeAreaView style={{ flex: 1 }}>
              <WebView
                ref={fullScreenRef}
                source={{ uri: fullScreenUrl, headers: { Authorization: `Bearer ${accessToken}` } }}
                style={{ flex: 1 }}
                javaScriptEnabled
                onMessage={handleWVMessage}
                injectedJavaScriptBeforeContentLoaded={INJECTED_BRIDGE}
                onNavigationStateChange={(navState) => {
                  setCanGoBack(navState.canGoBack);
                  setCanGoForward(navState.canGoForward);
                }}
              />
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  padding: 12,
                  backgroundColor: "#FFF",
                  alignItems: "center"
                }}
              >
                <TouchableOpacity
                  style={{
                    padding: 8,
                    backgroundColor: canGoBack ? "#007AFF" : "#CCC",
                    borderRadius: 8,
                    minWidth: 80,
                    alignItems: "center"
                  }}
                  onPress={() => {
                    if (fullScreenRef.current && canGoBack) {
                      fullScreenRef.current.goBack();
                    }
                  }}
                  disabled={!canGoBack}
                >
                  <Text style={{ color: "#FFF", fontWeight: "600" }}>Back</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    padding: 8,
                    backgroundColor: "#FF3B30",
                    borderRadius: 8,
                    minWidth: 80,
                    alignItems: "center"
                  }}
                  onPress={() => {
                    setFullScreenUrl(null);
                    mainWebviewRef.current?.reload(); // refresh main WebView
                  }}
                >
                  <Text style={{ color: "#FFF", fontWeight: "600" }}>Close</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    padding: 8,
                    backgroundColor: canGoForward ? "#007AFF" : "#CCC",
                    borderRadius: 8,
                    minWidth: 80,
                    alignItems: "center"
                  }}
                  onPress={() => {
                    if (fullScreenRef.current && canGoForward) {
                      fullScreenRef.current.goForward();
                    }
                  }}
                  disabled={!canGoForward}
                >
                  <Text style={{ color: "#FFF", fontWeight: "600" }}>Forward</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </Modal>
        )}

        {/* Bottom Navigation */}
        <View style={{ height: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: '#895129' }}>
          <TouchableOpacity onPress={() => mainWebviewRef.current?.reload()}>
            <Text style={{ textAlign: 'center', fontWeight: 'bold', padding: 10, color: '#fff' }}>Bottom Navigation</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.button_channel} className='flex'>
        <TouchableOpacity
          style={[styles.button_channel_style, loading && { opacity: 0.7 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>The H</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button_channel_style, loading && { opacity: 0.7 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>HillState</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  webviewContainer: {
    flex: 1,
    // backgroundColor: "#fff",
  },
  button_channel: {
    flexDirection: 'row',
    justifyContent: 'space-around',


  },
  button_channel_style: {
    gap: 10,
    backgroundColor: "#7F5542",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    width: '48%',
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
