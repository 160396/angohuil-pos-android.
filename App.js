import React, { useState } from 'react';
import { BackHandler, Platform, SafeAreaView, StatusBar, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const POS_URL = 'https://angohuil-pos-staging.manuelmarquesedgar644.workers.dev';

export default function App() {
  const [canGoBack, setCanGoBack] = useState(false);
  const [webview, setWebview] = useState(null);
  React.useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (webview && canGoBack) { webview.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [webview, canGoBack]);

  return (
    <SafeAreaView style={styles.root}>
      <ExpoStatusBar style="light" backgroundColor="#111827" />
      <View style={styles.header}>
        <Text style={styles.brand}>ANGOHUIL POS — TESTE</Text>
        <Text style={styles.subtitle}>Ambiente de testes • Não usar para vendas reais</Text>
      </View>
      <WebView
        ref={setWebview}
        source={{ uri: POS_URL }}
        onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        originWhitelist={['https://*']}
        setSupportMultipleWindows={false}
        startInLoadingState
        renderError={() => <View style={styles.error}><Text style={styles.errorTitle}>Não foi possível ligar</Text><Text style={styles.errorText}>Verifique a internet e tente novamente.</Text><TouchableOpacity style={styles.button} onPress={() => webview?.reload()}><Text style={styles.buttonText}>Tentar novamente</Text></TouchableOpacity></View>}
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root:{flex:1,backgroundColor:'#111827',paddingTop:Platform.OS==='android'?StatusBar.currentHeight||0:0},
  header:{backgroundColor:'#111827',paddingHorizontal:16,paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#374151'},
  brand:{color:'#fff',fontSize:18,fontWeight:'800',letterSpacing:1},
  subtitle:{color:'#cbd5e1',fontSize:12,marginTop:2},
  error:{flex:1,alignItems:'center',justifyContent:'center',padding:24,backgroundColor:'#f8fafc'},
  errorTitle:{fontSize:20,fontWeight:'700',color:'#111827',marginBottom:8},
  errorText:{fontSize:14,color:'#475569',textAlign:'center',marginBottom:18},
  button:{backgroundColor:'#166534',paddingVertical:12,paddingHorizontal:18,borderRadius:8},
  buttonText:{color:'#fff',fontWeight:'700'}
});