import React, { useRef, useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { filteringService } from '@/lib/services/filtering';
import { storageService } from '@/lib/services/storage';
import { useProtection } from '@/lib/context/ProtectionContext';
import { cn } from '@/lib/utils';

interface WebViewBrowserProps {
  className?: string;
}

/**
 * Real WebView Browser Component
 * Provides actual web browsing with live DNS and keyword filtering
 */
export function WebViewBrowser({ className }: WebViewBrowserProps) {
  const webViewRef = useRef<WebView>(null);
  const [url, setUrl] = useState('https://www.google.com');
  const [currentUrl, setCurrentUrl] = useState('https://www.google.com');
  const [isLoading, setIsLoading] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const { protection } = useProtection();

  /**
   * Check if URL should be blocked
   */
  const shouldBlockUrl = useCallback(async (checkUrl: string): Promise<boolean> => {
    try {
      // Extract domain from URL
      const urlObj = new URL(checkUrl);
      const domain = urlObj.hostname;

      // Check DNS blocking
      if (protection.dnsBlocking) {
        const isDomainBlocked = await filteringService.isDomainBlocked(domain);
        if (isDomainBlocked) {
          setBlockedReason(`Domain blocked: ${domain}`);
          return true;
        }
      }

      // Check keyword filtering for search queries
      if (protection.keywordFiltering) {
        const searchParams = urlObj.searchParams.get('q');
        if (searchParams) {
          const isKeywordBlocked = await filteringService.isKeywordBlocked(searchParams);
          if (isKeywordBlocked) {
            setBlockedReason(`Explicit search query blocked`);
            return true;
          }
        }
      }

      // Log allowed URL
      await storageService.addActivityLog({
        type: 'allowed_site',
        content: domain,
        timestamp: new Date().toISOString(),
      });

      return false;
    } catch (error) {
      console.error('Error checking URL:', error);
      return false;
    }
  }, [protection]);

  /**
   * Handle URL navigation
   */
  const handleNavigate = useCallback(async () => {
    if (!url) return;

    // Ensure URL has protocol
    let finalUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      finalUrl = `https://${url}`;
    }

    // Check if URL should be blocked
    const blocked = await shouldBlockUrl(finalUrl);
    if (blocked) {
      setIsBlocked(true);
      return;
    }

    setIsBlocked(false);
    setCurrentUrl(finalUrl);
    webViewRef.current?.loadUrl(finalUrl);
  }, [url, shouldBlockUrl]);

  /**
   * Handle WebView navigation state changes
   */
  const handleNavigationStateChange = useCallback(
    async (navState: any) => {
      setCanGoBack(navState.canGoBack);
      setCanGoForward(navState.canGoForward);
      setCurrentUrl(navState.url);

      // Check if navigated URL should be blocked
      const blocked = await shouldBlockUrl(navState.url);
      if (blocked) {
        setIsBlocked(true);
        webViewRef.current?.goBack();
      } else {
        setIsBlocked(false);
      }
    },
    [shouldBlockUrl]
  );

  /**
   * Handle search query
   */
  const handleSearch = useCallback(
    async (query: string) => {
      if (!query) return;

      // Check if search query is blocked
      if (protection.keywordFiltering) {
        const isBlocked = await filteringService.isKeywordBlocked(query);
        if (isBlocked) {
          setBlockedReason('Explicit search query blocked');
          setIsBlocked(true);
          return;
        }
      }

      // Perform safe search
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&safe=active`;
      setUrl(searchUrl);
      setCurrentUrl(searchUrl);
      setIsBlocked(false);
      webViewRef.current?.loadUrl(searchUrl);
    },
    [protection]
  );

  /**
   * Inject JavaScript for search interception
   */
  const injectedJavaScript = `
    (function() {
      // Override search form submission
      const forms = document.querySelectorAll('form');
      forms.forEach(form => {
        form.addEventListener('submit', function(e) {
          const searchInput = form.querySelector('input[name="q"]');
          if (searchInput) {
            const query = searchInput.value;
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'search',
              query: query
            }));
          }
        });
      });

      // Monitor all links
      document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.href) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'link_click',
            url: link.href
          }));
        }
      }, true);
    })();
    true;
  `;

  /**
   * Handle messages from WebView
   */
  const handleWebViewMessage = useCallback(
    async (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);

        if (data.type === 'search') {
          await handleSearch(data.query);
        } else if (data.type === 'link_click') {
          const blocked = await shouldBlockUrl(data.url);
          if (blocked) {
            setIsBlocked(true);
          }
        }
      } catch (error) {
        console.error('Error handling WebView message:', error);
      }
    },
    [handleSearch, shouldBlockUrl]
  );

  return (
    <View className={cn('flex-1 bg-background', className)}>
      {/* Address Bar */}
      <View className="bg-surface border-b border-border p-3 gap-2">
        <View className="flex-row gap-2 items-center">
          <TextInput
            className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
            placeholder="Enter URL or search..."
            placeholderTextColor="#9BA1A6"
            value={url}
            onChangeText={setUrl}
            onSubmitEditing={handleNavigate}
            returnKeyType="go"
          />
          <Pressable
            onPress={handleNavigate}
            className="bg-primary px-4 py-2 rounded-lg active:opacity-80"
          >
            <Text className="text-background font-semibold">Go</Text>
          </Pressable>
        </View>

        {/* Browser Controls */}
        <View className="flex-row gap-2 justify-center">
          <Pressable
            onPress={() => webViewRef.current?.goBack()}
            disabled={!canGoBack}
            className={cn(
              'px-3 py-2 rounded-lg',
              canGoBack ? 'bg-primary' : 'bg-muted opacity-50'
            )}
          >
            <Text className="text-background font-semibold">← Back</Text>
          </Pressable>

          <Pressable
            onPress={() => webViewRef.current?.goForward()}
            disabled={!canGoForward}
            className={cn(
              'px-3 py-2 rounded-lg',
              canGoForward ? 'bg-primary' : 'bg-muted opacity-50'
            )}
          >
            <Text className="text-background font-semibold">Forward →</Text>
          </Pressable>

          <Pressable
            onPress={() => webViewRef.current?.reload()}
            className="px-3 py-2 rounded-lg bg-primary"
          >
            <Text className="text-background font-semibold">⟳ Refresh</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setUrl('https://www.google.com');
              setCurrentUrl('https://www.google.com');
              webViewRef.current?.loadUrl('https://www.google.com');
            }}
            className="px-3 py-2 rounded-lg bg-primary"
          >
            <Text className="text-background font-semibold">⌂ Home</Text>
          </Pressable>
        </View>

        {/* Current URL Display */}
        <Text className="text-xs text-muted px-2">{currentUrl}</Text>
      </View>

      {/* Blocked Content Modal */}
      {isBlocked && (
        <View className="flex-1 justify-center items-center bg-background/90 gap-4 p-6">
          <View className="bg-surface rounded-2xl p-6 gap-4 max-w-sm">
            <Text className="text-2xl font-bold text-error text-center">Content Blocked</Text>
            <Text className="text-base text-foreground text-center">{blockedReason}</Text>
            <Text className="text-sm text-muted text-center">
              This content has been blocked by PureLock protection.
            </Text>
            <Pressable
              onPress={() => {
                setIsBlocked(false);
                webViewRef.current?.goBack();
              }}
              className="bg-primary px-6 py-3 rounded-lg active:opacity-80"
            >
              <Text className="text-background font-semibold text-center">Go Back</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* WebView */}
      {!isBlocked && (
        <>
          {isLoading && (
            <View className="absolute inset-0 justify-center items-center bg-background/50 z-50">
              <ActivityIndicator size="large" color="#0a7ea4" />
            </View>
          )}
          <WebView
            ref={webViewRef}
            source={{ uri: currentUrl }}
            onNavigationStateChange={handleNavigationStateChange}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
            onMessage={handleWebViewMessage}
            injectedJavaScript={injectedJavaScript}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            scalesPageToFit={true}
            style={{ flex: 1 }}
            // Safe search enforcement
            userAgent="Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
          />
        </>
      )}
    </View>
  );
}
