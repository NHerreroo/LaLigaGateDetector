// Content script para detectar Ligagate específicamente
(function() {
    'use strict';
    
    function checkPageForLigagate() {
      // Patrones ESPECÍFICOS del bloqueo LaLiga
      const ligagateIndicators = [
        'liga gate',
        'ligagate',
        'laliga gate', 
        'bloqueo laliga',
        'bloqueo masivo laliga',
        'acceso restringido por su operador',
        'restricción de acceso por operador',
        'disposiciones legales en materia de propiedad intelectual',
        'de acuerdo con lo establecido en la ley de propiedad intelectual',
        'operador de telecomunicaciones ha bloqueado',
        'comisión de propiedad intelectual',
        'sección segunda de la comisión',
        'cpi.int',
        'bloqueo judicial de sitio web',
        'deporte en abierto',
        'partido en abierto',
        'streaming ilegal',
        'retransmisión no autorizada'
      ];
      
      const bodyText = document.body.innerText.toLowerCase();
      const title = document.title.toLowerCase();
      const htmlContent = document.documentElement.innerHTML.toLowerCase();
      
      // Verificar específicamente patrones de LaLiga
      const hasLigagateContent = ligagateIndicators.some(indicator => 
        bodyText.includes(indicator.toLowerCase()) || 
        title.includes(indicator.toLowerCase()) ||
        htmlContent.includes(indicator.toLowerCase())
      );
      
      // Verificar URLs específicas de bloqueo
      const blockedUrls = [
        'cpi.int',
        'comisionpropiedadintelectual',
        'bloqueojudicial',
        'deporteenabierto'
      ];
      
      const currentUrl = window.location.href.toLowerCase();
      const hasBlockedUrl = blockedUrls.some(url => currentUrl.includes(url));
      
      // Verificar estructura de páginas de bloqueo oficiales
      const hasBlockPageStructure = isBlockPageStructure();
      
      const isLigagateBlocked = hasLigagateContent || hasBlockedUrl || hasBlockPageStructure;
      
      console.log('Ligagate Check:', {
        hasLigagateContent,
        hasBlockedUrl, 
        hasBlockPageStructure,
        isBlocked: isLigagateBlocked
      });
      
      // Mostrar popup solo si está bloqueado por Ligagate
      if (isLigagateBlocked) {
        showLigagatePopup();
      } else {
        // Solo mostrar "NO" si el usuario lo solicita explícitamente
        // No mostrar automáticamente para no molestar
      }
      
      return isLigagateBlocked;
    }
    
    function isBlockPageStructure() {
      // Detectar páginas de bloqueo oficiales por su estructura
      const commonBlockSelectors = [
        '[class*="block"]',
        '[class*="restrict"]',
        '[class*="deny"]',
        '[class*="dns"]',
        '[class*="error"]',
        '.block-page',
        '.access-denied',
        '.dns-block',
        '.restricted-access'
      ];
      
      // Verificar elementos visuales típicos de páginas de bloqueo
      const hasBlockElements = commonBlockSelectors.some(selector => 
        document.querySelector(selector)
      );
      
      // Verificar contenido específico de páginas de bloqueo español
      const blockTexts = [
        'acceso restringido',
        'sitio bloqueado',
        'operador de telecomunicaciones',
        'disposiciones legales',
        'propiedad intelectual',
        'bloqueo judicial'
      ];
      
      const pageText = document.body.innerText.toLowerCase();
      const hasBlockText = blockTexts.some(text => pageText.includes(text));
      
      // Verificar si es una página mínima de error (pocos elementos)
      const isMinimalPage = document.body.children.length <= 3;
      
      return (hasBlockElements && hasBlockText) || (isMinimalPage && hasBlockText);
    }
    
    function showLigagatePopup() {
      // Evitar múltiples popups
      if (document.getElementById('ligagate-detector-popup')) {
        return;
      }
      
      const popup = document.createElement('div');
      popup.id = 'ligagate-detector-popup';
      popup.innerHTML = `
        <div style="
          position: fixed;
          top: 20px;
          right: 20px;
          background: #ff4444;
          color: white;
          padding: 15px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          z-index: 10000;
          font-family: Arial, sans-serif;
          font-size: 14px;
          max-width: 300px;
          border-left: 5px solid #cc0000;
        ">
          <strong>🚫 BLOQUEO LIGAGATE DETECTADO</strong>
          <div style="margin-top: 8px; font-size: 16px; font-weight: bold;">
            RESULTADO: <span style="color: #ffff00;">SI</span>
          </div>
          <div style="margin-top: 5px; font-size: 12px;">
            Esta página está bloqueada por el filtrado DNS de LaLiga
          </div>
          <button onclick="this.parentElement.remove()" style="
            margin-top: 10px;
            background: white;
            color: #ff4444;
            border: none;
            padding: 5px 10px;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
          ">Cerrar</button>
        </div>
      `;
      
      document.body.appendChild(popup);
      
      // Auto-remover después de 15 segundos
      setTimeout(() => {
        if (popup.parentElement) {
          popup.remove();
        }
      }, 15000);
    }
    
    function showNoBlockPopup() {
      // Solo mostrar este popup cuando se solicite manualmente
      const popup = document.createElement('div');
      popup.id = 'ligagate-detector-no-block';
      popup.innerHTML = `
        <div style="
          position: fixed;
          top: 20px;
          right: 20px;
          background: #00c851;
          color: white;
          padding: 15px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          z-index: 10000;
          font-family: Arial, sans-serif;
          font-size: 14px;
          max-width: 250px;
          border-left: 5px solid #007e33;
        ">
          <strong>✅ Sin bloqueo Ligagate</strong>
          <div style="margin-top: 8px; font-size: 16px; font-weight: bold;">
            RESULTADO: <span style="color: #ffff00;">NO</span>
          </div>
          <div style="margin-top: 5px; font-size: 12px;">
            Esta página NO está afectada por el bloqueo de LaLiga
          </div>
          <button onclick="this.parentElement.remove()" style="
            margin-top: 10px;
            background: white;
            color: #00c851;
            border: none;
            padding: 5px 10px;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
          ">Cerrar</button>
        </div>
      `;
      
      document.body.appendChild(popup);
      
      setTimeout(() => {
        if (popup.parentElement) {
          popup.remove();
        }
      }, 5000);
    }
    
    // Esperar a que la página cargue completamente
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        setTimeout(checkPageForLigagate, 1000);
      });
    } else {
      setTimeout(checkPageForLigagate, 1000);
    }
    
    // Escuchar mensajes desde el popup
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
      if (request.action === "manualCheck") {
        const isBlocked = checkPageForLigagate();
        if (!isBlocked) {
          showNoBlockPopup();
        }
        sendResponse({isBlocked: isBlocked});
      }
      
      if (request.action === "quickCheck") {
        const isBlocked = checkPageForLigagate();
        sendResponse({isBlocked: isBlocked});
      }
    });
    
  })();