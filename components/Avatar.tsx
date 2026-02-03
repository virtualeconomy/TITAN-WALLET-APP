import React from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const JdenticonWebView = ({ value = '', size = 45 }) => {
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <script src="https://cdn.jsdelivr.net/npm/jdenticon@3.2.0/dist/jdenticon.min.js" async></script>
</head>
<body style="margin:0; padding:0; overflow:hidden;">
  <svg width="${size}" height="${size}" data-jdenticon-value="${value}" id="identicon"></svg>
  <script>
  window.jdenticon_config = {
  hues: [190],
  lightness: {
    color: [0.2, 0.71],
    grayscale: [0.0, 0.51],
  },
  saturation: {
    color: 1.0,
    grayscale: 1.0,
  },
  backColor: "#0000",
  replaceMode: "observe",
};
    document.addEventListener('DOMContentLoaded', function() {
      jdenticon();
    });
    if (typeof jdenticon !== 'undefined') {
      jdenticon();
    }
  </script>
</body>
</html>
  `;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        style={styles.webview}
        containerStyle={{ backgroundColor: 'transparent' }}
        scalesPageToFit={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        mixedContentMode="always"
        renderLoading={() => null}
        onError={(error) => console.error('WebView error:', error)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 0,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});

export default JdenticonWebView;