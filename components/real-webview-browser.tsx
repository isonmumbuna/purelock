import React, { useRef, useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import WebView from 'react-native-webview';
import { filteringService } from '@/lib/services/filtering';
import { storageService } from '@/lib/services/storage';

interface BrowserState {
  url: string;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  blocked: boolean;
  blockedReason: string;
}

export function RealWebViewBrowser() {
  const webViewRef = useRef<WebView>(null);
  const [state, setState] = useState<BrowserState>({
    url: 'https://www.google.com',
    canGoBack: false,
    canGoForward: false,
    isLoading: false,
    blocked: false,
    blockedReason: '',
  });
  const [inputUrl, setInputUrl] = useState('https://www.google.com');

  // Check if URL should be blocked
  const checkUrl = useCallback(async (url: string) => {
    try {
      // Extract domain from URL
      const urlObj = new URL(url);
      const domain = urlObj.hostname;

      // Check DNS blocking
      const dnsBlocked = filteringService.checkDomain(domain);
      if (dnsBlocked) {
        setState(prev => ({
          ...prev,
          blocked: true,
          blockedReason: `Domain blocked: ${domain}`,
        }));
        await storageService.logBlockedContent({
          type: 'website',
          content: domain,
          reason: 'DNS blocking',
          timestamp: Date.now(),
        });
        return false;
      }

      // Check search query if it's a search engine
      if (domain.includes('google.com') || domain.includes('bing.com')) {
        const searchQuery = urlObj.searchParams.get('q') || '';
        const keywordBlocked = filteringService.checkKeyword(searchQuery);
        if (keywordBlocked) {
          setState(prev => ({
            ...prev,
            blocked: true,
            blockedReason: `Search blocked: Explicit content detected`,
          }));
          await storageService.logBlockedContent({
            type: 'search',
            content: searchQuery,
            reason: 'Keyword filtering',
            timestamp: Date.now(),
          });
          return false;
        }
      }

      setState(prev => ({
        ...prev,
        blocked: false,
        blockedReason: '',
        url,
      }));
      return true;
    } catch (error) {
      console.error('URL check error:', error);
      return true;
    }
  }, []);

  const handleLoadUrl = useCallback(async () => {
    let url = inputUrl;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const allowed = await checkUrl(url);
    if (allowed && webViewRef.current) {
      webViewRef.current.injectJavaScript(`window.location.href = '${url}';`);
    }
  }, [inputUrl, checkUrl]);

  const handleNavigationStateChange = useCallback(async (navState: any) => {
    const { url, canGoBack, canGoForward, loading } = navState;
    
    // Check if URL is blocked
    const allowed = await checkUrl(url);
    
    setState(prev => ({
      ...prev,
      canGoBack,
      canGoForward,
      isLoading: loading,
      url: allowed ? url : prev.url,
    }));

    if (!allowed && webViewRef.current) {
      webViewRef.current.goBack();
    }
  }, [checkUrl]);

  const handleGoBack = () => {
    if (state.canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    }
  };

  const handleGoForward = () => {
    if (state.canGoForward && webViewRef.current) {
      webViewRef.current.goForward();
    }
  };

  const handleRefresh = () => {
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  };

  const handleHome = () => {
    setInputUrl('https://www.google.com');
    handleLoadUrl();
  };

  if (state.blocked) {
    return (
      <View className="flex-1 bg-background justify-center items-center p-6">
        <View className="bg-error/20 border border-error rounded-2xl p-6 items-center">
          <Text className="text-2xl font-bold text-error mb-2">🛑 Content Blocked</Text>
          <Text className="text-base text-foreground text-center mb-4">
            {state.blockedReason}
          </Text>
          <Text className="text-sm text-muted text-center mb-6">
            This content has been blocked by PureLock protection.
          </Text>
          <Pressable
            onPress={() => setState(prev => ({ ...prev, blocked: false }))}
            className="bg-primary px-6 py-3 rounded-lg"
          >
            <Text className="text-background font-semibold">Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Address Bar */}
      <View className="bg-surface border-b border-border p-3 gap-2">
        <View className="flex-row gap-2 items-center">
          <Pressable
            onPress={handleGoBack}
            disabled={!state.canGoBack}
            className="p-2 bg-primary/20 rounded-lg"
          >
            <Text className="text-primary font-bold">←</Text>
          </Pressable>
          <Pressable
            onPress={handleGoForward}
            disabled={!state.canGoForward}
            className="p-2 bg-primary/20 rounded-lg"
          >
            <Text className="text-primary font-bold">→</Text>
          </Pressable>
          <Pressable
            onPress={handleRefresh}
            className="p-2 bg-primary/20 rounded-lg"
          >
            <Text className="text-primary font-bold">↻</Text>
          </Pressable>
          <Pressable
            onPress={handleHome}
            className="p-2 bg-primary/20 rounded-lg"
          >
            <Text className="text-primary font-bold">⌂</Text>
          </Pressable>
        </View>
        <View className="flex-row gap-2 items-center">
          <TextInput
            value={inputUrl}
            onChangeText={setInputUrl}
            placeholder="Enter URL..."
            placeholderTextColor="#999"
            onSubmitEditing={handleLoadUrl}
            className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
          />
          <Pressable
            onPress={handleLoadUrl}
            className="bg-primary px-4 py-2 rounded-lg"
          >
            <Text className="text-background font-semibold">Go</Text>
          </Pressable>
        </View>
      </View>

      {/* Loading Indicator */}
      {state.isLoading && (
        <View className="bg-primary/10 p-2 items-center">
          <ActivityIndicator size="small" color="#0a7ea4" />
        </View>
      )}

      {/* WebView */}
      <WebView
        ref={webViewRef}
        source={{ uri: state.url }}
        onNavigationStateChange={handleNavigationStateChange}
        startInLoadingState={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        renderLoading={() => (
          <View className="flex-1 justify-center items-center bg-background">
            <ActivityIndicator size="large" color="#0a7ea4" />
          </View>
        )}
      />
    </View>
  );
}
