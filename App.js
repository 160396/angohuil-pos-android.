import React, { useState, useEffect, useCallback } from 'react';
import { BackHandler, Platform, SafeAreaView, StatusBar, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, AppState } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const POS_URL = 'https://angohuil-pos.manuelmarquesedgar644.workers.dev';

export default function App() {
  const [canGoBack, setCanGoBack] = useState(false);
  const [webview, setWebview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState(false);
  const [lastLoaded, setLastLoaded] = useState(null);

  const reload = useCallback(() => {
    setPageError(false);
    setLoading(true);
    if (webview) webview.reload();
  }, [webview]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (webview && canGoBack) { webview.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [webview, canGoBack]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      // Só tenta recuperar automaticamente se a página já tiver reportado erro.
      if (state === 'active' && pageError && webview) reload();
    });
    return () => sub.remove();
  }, [pageError, webview, reload]);

  return (
    <SafeAreaView style={styles.root}>
      <ExpoStatusBar style="light" backgroundColor="#111827" />
      <View style={styles.header}>
        <View style={styles.brandBlock}>
          <Text style={styles.brand}>ANGOHUIL POS</Text>
          <Text style={styles.subtitle}>Vendas • Stock • Devoluções</Text>
          {lastLoaded ? <Text style={styles.status}>Ligação activa · {lastLoaded}</Text> : null}
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Recarregar POS" style={styles.reloadButton} onPress={reload}>
          <Text style={styles.reloadText}>↻ Recarregar</Text>
        </TouchableOpacity>
      </View>
      {loading && !pageError ? (
        <View style={styles.loading}><ActivityIndicator size="large" color="#166534" /><Text style={styles.loadingText}>A ligar ao POS oficial…</Text></View>
      ) : null}
      <WebView
        ref={setWebview}
        source={{ uri: POS_URL }}
        onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
        onLoadStart={() => { setLoading(true); setPageError(false); }}
        onLoadEnd={() => { setLoading(false); setLastLoaded(new Date().toLocaleTimeString()); }}
        onError={() => { setLoading(false); setPageError(true); }}
        onHttpError={(event) => {
          if (event.nativeEvent.statusCode >= 500) setPageError(true);
        }}
        onRenderProcessGone={() => { setLoading(false); setPageError(true); }}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        originWhitelist={['https://*']}
        setSupportMultipleWindows={false}
        startInLoadingState={false}
        cacheEnabled={false}
        cacheMode="LOAD_NO_CACHE"
        incognito={false}
        renderError={() => (
          <View style={styles.error}>
            <Text style={styles.errorTitle}>Não foi possível ligar</Text>
            <Text style={styles.errorText}>O POS não respondeu. Confirme a internet e toque em Recarregar. Os dados guardados no servidor não são apagados por esta falha.</Text>
            <TouchableOpacity style={styles.button} onPress={reload}><Text style={styles.buttonText}>Tentar novamente</Text></TouchableOpacity>
          </View>
        )}
      />
      {pageError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>Falha de ligação detectada. Os dados podem não estar actualizados.</Text>
          <TouchableOpacity onPress={reload} style={styles.bannerButton}><Text style={styles.bannerButtonText}>Tentar novamente</Text></TouchableOpacity>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:{flex:1,backgroundColor:'#111827',paddingTop:Platform.OS==='android'?StatusBar.currentHeight||0:0},
  header:{backgroundColor:'#111827',paddingHorizontal:14,paddingVertical:9,borderBottomWidth:1,borderBottomColor:'#374151',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  brandBlock:{flex:1},
  brand:{color:'#fff',fontSize:18,fontWeight:'800',letterSpacing:1},
  subtitle:{color:'#cbd5e1',fontSize:12,marginTop:2},
  status:{color:'#86efac',fontSize:10,marginTop:3},
  reloadButton:{backgroundColor:'#166534',paddingVertical:9,paddingHorizontal:11,borderRadius:8,marginLeft:8},
  reloadText:{color:'#fff',fontWeight:'700',fontSize:12},
  loading:{position:'absolute',top:68,left:0,right:0,zIndex:2,alignItems:'center',padding:10,backgroundColor:'#f8fafc'},
  loadingText:{color:'#334155',fontSize:12,marginTop:6},
  error:{flex:1,alignItems:'center',justifyContent:'center',padding:24,backgroundColor:'#f8fafc'},
  errorTitle:{fontSize:20,fontWeight:'700',color:'#111827',marginBottom:8},
  errorText:{fontSize:14,color:'#475569',textAlign:'center',marginBottom:18,lineHeight:21},
  button:{backgroundColor:'#166534',paddingVertical:12,paddingHorizontal:18,borderRadius:8},
  buttonText:{color:'#fff',fontWeight:'700'},
  errorBanner:{backgroundColor:'#7f1d1d',padding:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  errorBannerText:{color:'#fff',fontSize:11,flex:1,marginRight:8},
  bannerButton:{backgroundColor:'#fff',paddingVertical:7,paddingHorizontal:9,borderRadius:6},
  bannerButtonText:{color:'#7f1d1d',fontSize:11,fontWeight:'700'}
});
