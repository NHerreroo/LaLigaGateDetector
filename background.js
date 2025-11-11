// Background script mejorado para Ligagate
async function checkLigagate(tabId, url) {
    try {
      // Solo verificar en ciertos dominios sospechosos o en todos si es necesario
      const shouldCheck = true; // Verificar todas las páginas
      
      if (shouldCheck) {
        const isBlocked = await checkTabContent(tabId);
        
        chrome.storage.local.set({ 
          [`ligagate_${tabId}`]: isBlocked ? 'SI' : 'NO',
          lastCheck: new Date().toISOString()
        });
        
        console.log(`Ligagate check for tab ${tabId}:`, isBlocked ? 'SI' : 'NO');
      }
      
    } catch (error) {
      console.error('Error checking Ligagate:', error);
      chrome.storage.local.set({ 
        [`ligagate_${tabId}`]: 'NO'
      });
    }
  }
  
  async function checkTabContent(tabId) {
    return new Promise((resolve) => {
      chrome.tabs.get(tabId, (tab) => {
        if (chrome.runtime.lastError) {
          resolve(false);
          return;
        }
        
        // Usar content script para verificación detallada
        chrome.tabs.sendMessage(tabId, {action: "quickCheck"}, (response) => {
          if (chrome.runtime.lastError) {
            // Content script no disponible, asumir no bloqueado
            resolve(false);
          } else {
            resolve(response?.isBlocked || false);
          }
        });
      });
    });
  }
  
  // Escuchar cambios de navegación
  chrome.webNavigation.onCompleted.addListener((details) => {
    // Esperar un poco para que la página cargue completamente
    setTimeout(() => {
      checkLigagate(details.tabId, details.url);
    }, 2000);
  });
  
  // Escuchar cambios de URL
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
      setTimeout(() => {
        checkLigagate(tabId, tab.url);
      }, 2000);
    }
  });
  
  // Escuchar mensajes desde content script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "ligagateResult") {
      chrome.storage.local.set({
        [`ligagate_${sender.tab.id}`]: request.isBlocked ? 'SI' : 'NO'
      });
      sendResponse({received: true});
    }
    
    if (request.action === "getLigagateStatus") {
      chrome.storage.local.get([`ligagate_${sender.tab.id}`], (result) => {
        sendResponse({status: result[`ligagate_${sender.tab.id}`] || 'NO'});
      });
      return true;
    }
  });