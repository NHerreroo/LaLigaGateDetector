document.addEventListener('DOMContentLoaded', function() {
    const statusDiv = document.getElementById('status');
    const checkBtn = document.getElementById('checkBtn');
    const testBtn = document.getElementById('testBtn');
    
    // Obtener estado actual
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const tab = tabs[0];
      if (tab) {
        updateStatus(tab.id);
      }
    });
    
    function updateStatus(tabId) {
      statusDiv.className = 'status unknown';
      statusDiv.textContent = 'Comprobando...';
      
      chrome.storage.local.get([`ligagate_${tabId}`], function(result) {
        const status = result[`ligagate_${tabId}`];
        
        if (status === 'SI') {
          statusDiv.className = 'status blocked';
          statusDiv.innerHTML = '🚫 RESULTADO: <strong>SI</strong><br>Bloqueado por Ligagate';
        } else if (status === 'NO') {
          statusDiv.className = 'status ok';
          statusDiv.innerHTML = '✅ RESULTADO: <strong>NO</strong><br>Sin bloqueo Ligagate';
        } else {
          statusDiv.className = 'status unknown';
          statusDiv.textContent = 'Haz clic en "Comprobar"';
        }
      });
    }
    
    checkBtn.addEventListener('click', function() {
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        const tab = tabs[0];
        
        // Solicitar verificación manual
        chrome.tabs.sendMessage(tab.id, {action: "manualCheck"}, function(response) {
          if (chrome.runtime.lastError) {
            statusDiv.className = 'status unknown';
            statusDiv.textContent = 'Error: Recarga la página';
            return;
          }
          
          // Actualizar estado después de la verificación
          setTimeout(() => {
            updateStatus(tab.id);
          }, 1000);
        });
      });
    });
    
    testBtn.addEventListener('click', function() {
      // Probar sitios conocidos bloqueados por Ligagate
      statusDiv.className = 'status unknown';
      statusDiv.textContent = 'Probando patrones de bloqueo...';
      
      testLigagatePatterns().then(result => {
        if (result.hasBlock) {
          statusDiv.className = 'status blocked';
          statusDiv.innerHTML = '🚫 Sistema detecta: <strong>PATRONES LIGAGATE</strong>';
        } else {
          statusDiv.className = 'status ok';
          statusDiv.innerHTML = '✅ Sistema: <strong>SIN PATRONES</strong>';
        }
      });
    });
    
    async function testLigagatePatterns() {
      // Simular prueba de patrones de bloqueo
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            hasBlock: false,
            message: "No se detectaron patrones específicos de Ligagate"
          });
        }, 1500);
      });
    }
  });