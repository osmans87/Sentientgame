// Tüm binalar için tıklama efektleri + NPC sistemi + Ses + Geri sayım + Oyun mekaniği + Puanlama

// Preload critical images
const preloadImages = [
    'original.png',
    'discordlight.png', 
    'xlight.png',
    'originaltglights.png',
    'sentilight.png',
    'oyunlogosu.png'
];

preloadImages.forEach(src => {
    const img = new Image();
    img.src = src;
});
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎮 JavaScript yüklendi! DOM hazır.');
    
    // Test: OYNA butonunu göster
    console.log('🔍 Game title elementi:', document.getElementById('game-title'));
    // Hazırlıklar
    // preloadProcessedMaskotFrames(); // maskotFrames tanımlanmadan önce çağrılmamalı
    // Oyun elemanları
    const discordClickArea = document.getElementById('discord-click-area');
    const xClickArea = document.getElementById('x-click-area');
    const telegramClickArea = document.getElementById('telegram-click-area');
    const sentientClickArea = document.getElementById('sentient-click-area');
    const discordLight = document.getElementById('discord-light');
    const xLight = document.getElementById('x-light');
    const telegramLight = document.getElementById('telegram-light');
    const sentientLight = document.getElementById('sentient-light');
    const npcsContainer = document.getElementById('npcs-container');
    const communityCount = document.getElementById('community-count');
    const clickCountDisplay = document.getElementById('click-count');

    const countdownTimer = document.getElementById('countdown-timer');
    const gameTitle = document.getElementById('game-title');
    const congratulations = document.getElementById('congratulations');
    const finalScore = document.getElementById('final-score');
    const highScoresList = document.getElementById('high-scores-list');
    const highScoresPanel = document.querySelector('.high-scores-panel');
    const highScoresTitle = document.querySelector('.high-scores-title');

    const tiklamaLabel = document.getElementById('tiklama-label');
    const toplulukLabel = document.getElementById('topluluk-label');
    const gameDescription = document.getElementById('game-description');
    const viewHighScores = document.getElementById('view-high-scores');

     const playAgainText = document.getElementById('play-again-text');
    // Pause menüsü
    const pauseMenu = document.getElementById('pause-menu');
    
    let discordLightOn = false;
    let xLightOn = false;
    let telegramLightOn = false;
    let sentientLightOn = false;
    let communitySize = 0;
    let countdown = 30;
    let gameStarted = false;
    let countdownInterval;
    let clickCount = 0;

    let gameWon = false;
    let gamePaused = false;
    let highScores = JSON.parse(localStorage.getItem('highScores')) || [];
    let lastGoodNpcSoundTime = 0;
    let goodNpcSoundCooldownMs = 0; // İlk NPC'den itibaren ses çıkabilsin
    let activeNpcGoodAudios = 0; // Aynı anda çalan iyi ses sayısı
    const maxNpcGoodConcurrent = 3; // Eşzamanlı üst sınır
    
    // Yeni maskot mekanik değişkenleri
    let currentMaskotBuilding = null; // Maskotun şu an bulunduğu bina
    let maskotTimeout = null; // (Eski) Maskot zamanlayıcısı - geriye dönük
    let maskotTimeoutVisible = null; // Maskot görünür kalma süresi
    let maskotTimeoutNext = null; // Bir sonraki maskot planlama süresi
    
    // Ses efektleri
    const smsSound = new Audio('sms.mp3');
    const clickSound = new Audio('click.mp3');
    const startSound = new Audio('ses/startt.wav');
    const maskotSound = new Audio('maskot_ses.mp3');
    const crowdSound = new Audio('ses/kalabalık.mp3');
    const crowdSound1 = new Audio('ses/kalabalık1.mp3');
    const crowdSound2 = new Audio('ses/kalabalık2.mp3');
    const countdownBeep = new Audio('ses/Time-tock.wav');
    const goldSound = new Audio('ses/altin.mp3');
    const menuSound = new Audio('ses/menu_sound.mp3');

    // Uzun çalan sesler için döngü ve ses ayarı
    crowdSound.loop = true;
    crowdSound.volume = 0.5;
    crowdSound1.loop = true;
    crowdSound1.volume = 0.4;
    crowdSound2.loop = true;
    crowdSound2.volume = 0.4;
    menuSound.loop = true;
    menuSound.volume = 0.4;

    // NPC iyi/kötü ses listeleri
    // Tüm dosyaları kapsayacak şekilde listeyi güncelledim (görüntüdeki isimlerle)
    const npcGoodSounds = [
        'ses/npc_sesleri/396193__plasterbrain__ui-cute-select-major-6th.flac',
        'ses/npc_sesleri/A_playful_and_cheerf-%231-1756810039882.mp3',
        'ses/npc_sesleri/A_playful_and_cheerf-%232-1756810039884.mp3',
        'ses/npc_sesleri/A_playful_and_cheerf-%233-1756810051832.mp3',
        'ses/npc_sesleri/A_playful_and_cheerf-%233-1756812943904.mp3',
        'ses/npc_sesleri/A_playful_and_cheerf-1756810039879.mp3',
        'ses/npc_sesleri/Generate_multiple_sh-%232-1756809753413.wav',
        'ses/npc_sesleri/Generate_multiple_sh-%232-1756809829216.wav',
        'ses/npc_sesleri/Generate_multiple_sh-%233-1756809753416.wav',
        'ses/npc_sesleri/Generate_multiple_sh-%233-1756809835119.wav',
        'ses/npc_sesleri/Generate_multiple_sh-%233-1756810082943.mp3',
        'ses/npc_sesleri/Generate_multiple_sh-1756809575229.wav',
        'ses/npc_sesleri/Generate_multiple_sh-1756809753408.wav',
        'ses/npc_sesleri/Generate_multiple_sh-1756809829203.wav',
        'ses/npc_sesleri/Generate_multiple_sh-1756809829203.wav',
        'ses/npc_sesleri/Generate_multiple_sh-1756809753416.wav',
        'ses/npc_sesleri/Generate_multiple_sh-1756809829216.wav',
        'ses/npc_sesleri/Generate_multiple_sh-1756809753408.wav'
    ];
    const npcBadSounds = [
        'ses/npc_badsound/06. I am so sorry.wav',
        'ses/npc_badsound/10. Nuh-uh.wav',
        'ses/npc_badsound/11. Nuh-uh.wav',
        'ses/npc_badsound/12. No way.wav',
        'ses/npc_badsound/13. Hmph.wav',
        'ses/npc_badsound/13. No.wav',
        'ses/npc_badsound/14. Bye.wav',
        'ses/npc_badsound/16. Goodbye.wav',
    ];

    function playRandomFrom(list, volume = 0.8) {
        const src = list[Math.floor(Math.random() * list.length)];
        const a = new Audio(src);
        a.volume = volume;
        a.play().catch(()=>{});
    }

    // NPC iyi sesleri için özel oynatıcı (olasılık + eşzamanlı sınır)
    function playNpcGoodSound(probability = 0.4, volume = 0.8) {
        if (sfxMuted) return;
        if (Math.random() > probability) return; // Her NPC'de ses çıkmasın
        if (activeNpcGoodAudios >= maxNpcGoodConcurrent) return;
        const src = npcGoodSounds[Math.floor(Math.random() * npcGoodSounds.length)];
        const a = new Audio(src);
        a.volume = volume;
        activeNpcGoodAudios++;
        a.onended = () => { activeNpcGoodAudios = Math.max(0, activeNpcGoodAudios - 1); };
        a.onerror = () => { activeNpcGoodAudios = Math.max(0, activeNpcGoodAudios - 1); };
        a.play().catch(() => { activeNpcGoodAudios = Math.max(0, activeNpcGoodAudios - 1); });
    }
    
    // Font karakterleri haritası
    const fontChars = {
        'A': 'font/A.png', 'B': 'font/B.png', 'C': 'font/C.png', 'D': 'font/D.png',
        'E': 'font/E.png', 'F': 'font/F.png', 'G': 'font/G.png', 'H': 'font/H.png',
        'I': 'font/I.png', 'J': 'font/J.png', 'K': 'font/K.png', 'L': 'font/L.png',
        'M': 'font/M.png', 'N': 'font/N.png', 'O': 'font/O.png', 'P': 'font/P.png',
        'R': 'font/R (2).png', 'S': 'font/S.png', 'T': 'font/T.png', 'U': 'font/U.png',
        'V': 'font/V.png', 'X': 'font/X.png', 'Y': 'font/Y.png', 'Z': 'font/z.png',
        'Ç': 'font/Ç.png', 'Ğ': 'font/Ğ.png', 'I': 'font/I.png', 'İ': 'font/İ.png',
        'Ö': 'font/Ö.png', 'Ş': 'font/Ş.png', 'Ü': 'font/Ü.png',
        '0': 'font/0.png', '1': 'font/1.png', '2': 'font/2.png', '3': 'font/3.png',
        '4': 'font/4.png', '5': 'font/5.png', '6': 'font/6.png', '7': 'font/7.png',
        '8': 'font/8.png', '9': 'font/9.png',
        '!': 'font/!.png', '#': 'font/#.png', '%': 'font/%.png',
        '(': 'font/(.png', ')': 'font/).png', '+': 'font/+.png',
        ' ': ' ' // Boşluk için
    };
    
    // PNG karakterlerle yazı oluşturma fonksiyonu
    function createPixelText(text, container, className = 'pixel-text', charHeight = 24) {
        console.log('📝 createPixelText çağrıldı:', text, container);
        if (!container) {
            console.error('❌ Container bulunamadı!', text);
            return;
        }
        container.innerHTML = '';
        const textContainer = document.createElement('div');
        textContainer.className = className;
        textContainer.style.display = 'flex';
        textContainer.style.alignItems = 'center';
        textContainer.style.gap = '2px';
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i].toUpperCase();
            if (char === ' ') {
                const space = document.createElement('div');
                space.style.width = '10px';
                textContainer.appendChild(space);
            } else if (fontChars[char]) {
                const charImg = document.createElement('img');
                charImg.src = fontChars[char];
                charImg.style.height = charHeight + 'px';
                charImg.style.width = 'auto';
                charImg.style.display = 'block';
                textContainer.appendChild(charImg);
            }
        }
        
        container.appendChild(textContainer);
    }
    

    

    
    // NPC görselleri listesi (sadece normal NPC'ler)
    const npcImages = [
        'npc/npc_1_1.png',
        'npc/npc_1_2.png',
        'npc/npc_1_3.png',
        'npc/npc_1_4.png',
        'npc/npc_2_1.png',
        'npc/npc_2_2.png',
        'npc/npc_2_3.png',
        'npc/npc_2_4.png',
        'npc/npc_3_1.png',
        'npc/npc_3_2.png',
        'npc/npc_3_3.png',
        'npc/npc_3_4.png',
        'npc/npc_4_1.png',
        'npc/npc_4_2.png',
        'npc/npc_4_3.png',
        'npc/npc_4_4.png'
    ];
    
         // Zemin konumları (ekranın alt 1/4'ü, çerçeve içinde)
     function getGroundPosition() {
         // Ekranın alt 1/4'ünde rastgele konum (çerçeve içinde)
         const minLeft = 20; // %20 (beyaz kenara taşmayı engelle)
         const maxLeft = 78; // %78 (sağdan da içeri)
         const minBottom = 0; // %0 (tam zemin)
         const maxBottom = 20; // %20 (ekranın alt 1/4'ü, binalardan uzak)
         
         const randomLeft = Math.random() * (maxLeft - minLeft) + minLeft;
         const randomBottom = Math.random() * (maxBottom - minBottom) + minBottom;
         
         return {
             left: randomLeft.toFixed(1) + '%',
             bottom: randomBottom.toFixed(1) + '%'
         };
     }
    
    // Işık kombinasyonlarına göre NPC çarpanı hesaplama
    function getNPCMultiplier() {
        let multiplier = 1;
        let lightsOn = 0;
        
        if (discordLightOn) lightsOn++;
        if (xLightOn) lightsOn++;
        if (telegramLightOn) lightsOn++;
        if (sentientLightOn) lightsOn++;
        
        // Temel çarpan: her ışık için +1
        multiplier += lightsOn;
        
        // En yüksek çarpan: Sentient → X → Discord → Telegram sıralaması
        if (sentientLightOn && xLightOn && discordLightOn && telegramLightOn) {
            multiplier += 50; // En yüksek çarpan
        } else if (sentientLightOn && xLightOn && discordLightOn) {
            multiplier += 30; // Sentient + X + Discord
        } else if (sentientLightOn && xLightOn) {
            multiplier += 20; // Sentient + X
        } else if (sentientLightOn) {
            multiplier += 10; // Sadece Sentient
        }
        
        // Aynı binayı tekrar tıklama durumunda düşük çarpan
        let sameBuildingClicks = 0;
        if (discordLightOn && clickCount % 4 === 0) sameBuildingClicks++;
        if (xLightOn && clickCount % 4 === 1) sameBuildingClicks++;
        if (telegramLightOn && clickCount % 4 === 2) sameBuildingClicks++;
        if (sentientLightOn && clickCount % 4 === 3) sameBuildingClicks++;
        
        if (sameBuildingClicks > 0) {
            multiplier -= 5; // Aynı binayı tıklamada çarpan azalır
        }
        
        // Tıklama sayısına göre bonus (azaltıldı)
        if (clickCount >= 10) multiplier += 3; // 10+ tıklama = +3 (azaltıldı)
        if (clickCount >= 20) multiplier += 5; // 20+ tıklama = +5 (azaltıldı)
        if (clickCount >= 30) multiplier += 8; // 30+ tıklama = +8 (azaltıldı)
        
        return Math.max(1, multiplier); // Minimum 1 çarpan
    }
    

    

    

    
         // Rastgele NPC ekleme fonksiyonu
    function addRandomNPC() {
        // Normal NPC seç (maskot NPC kaldırıldı)
        let selectedImage;
        const normalNPCs = npcImages;
        selectedImage = normalNPCs[Math.floor(Math.random() * normalNPCs.length)];
        
        const groundPosition = getGroundPosition();
        
        const npc = document.createElement('img');
        npc.src = selectedImage;
        npc.className = 'npc';
        npc.style.left = groundPosition.left;
        npc.style.bottom = groundPosition.bottom;
        
        npcsContainer.appendChild(npc);
        
        // Topluluk sayısını 1 artır (her NPC = 1 topluluk üyesi)
        communitySize += 1;
        
        // PNG karakterlerle sayıları güncelle
        createPixelText(communitySize.toString(), communityCount);
        
        // Explosion sesleri - belirli sayılarda çal
        checkExplosionSounds();
        
        // Kombo sesleri devre dışı
        
        // Kalabalık seslerini kontrol et (>=50'de kalabalık), iyi NPC sesleri ilk NPC'den itibaren serbest
        checkCrowdSounds();
        
        // NPC iyi seslerini sınırlı bir hızda çal
        // İlk NPC'den itibaren ses çıkabilsin (eşzamanlı sınır korunur)
        playNpcGoodSound(0.4, 0.7);
        
        // Debug: NPC sayısını kontrol et
        const actualNPCs = npcsContainer.querySelectorAll('.npc').length;
        console.log(`NPC eklendi. Topluluk: ${communitySize}, Ekrandaki NPC: ${actualNPCs}`);
        
        // Ses efekti çalmıyor (sadece maskot için özel ses)
    }
    
    // Çoklu NPC ekleme fonksiyonu
    function addMultipleNPCs(count) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                addRandomNPC();
            }, i * 50); // Her NPC 50ms arayla eklenir
        }
    }
    
         // NPC çıkma olasılığını kontrol eden fonksiyon
     function checkNPCSpawn(maskotMultiplier = 1) {
         if (!gameStarted || gameWon || gamePaused) return;
         
         const baseMultiplier = getNPCMultiplier();
         const multiplier = baseMultiplier * maskotMultiplier; // Maskot bonusu uygula
         const baseChance = 0.3; // %30 temel olasılık (artırıldı)
         const finalChance = baseChance * multiplier;
         
         // Rastgele sayı üret ve olasılığı kontrol et
         if (Math.random() < finalChance) {
             
             // Çarpanına göre NPC sayısı belirle (artırıldı)
             let npcCount = 1;
             
             if (multiplier >= 50) {
                 // En yüksek çarpan: 10-25 NPC (artırıldı)
                 npcCount = Math.floor(Math.random() * 16) + 10;
             } else if (multiplier >= 30) {
                 // Yüksek çarpan: 5-15 NPC (artırıldı)
                 npcCount = Math.floor(Math.random() * 11) + 5;
             } else if (multiplier >= 20) {
                 // Orta-yüksek çarpan: 3-8 NPC (artırıldı)
                 npcCount = Math.floor(Math.random() * 6) + 3;
             } else if (multiplier >= 10) {
                 // Orta çarpan: 2-5 NPC (artırıldı)
                 npcCount = Math.floor(Math.random() * 4) + 2;
             } else {
                 // Düşük çarpan: 1-3 NPC
                 npcCount = Math.floor(Math.random() * 3) + 1;
             }
             
             addMultipleNPCs(npcCount);
         }
     }
    
    // Geri sayım sayacı
    function updateCountdown() {
        if (gamePaused) { return; }
        if (countdown > 0) {
            countdown--;
            createPixelText(countdown.toString(), countdownTimer);
            
            // Son 5 saniye kala her saniye geri sayım sesi çal
            if (countdown <= 5 && countdown > 0) {
                countdownBeep.currentTime = 0;
                countdownBeep.play().catch(()=>{});
            }
        } else {
            createPixelText('0', countdownTimer);
            gameStarted = false;
            gameWon = true; // Oyun bitti olarak işaretle
            clearInterval(countdownInterval);
            // Tüm kalabalık seslerini durdur ve bitiş sesi çal
            if (!crowdSound.paused) { crowdSound.pause(); crowdSound.currentTime = 0; }
            if (!crowdSound1.paused) { crowdSound1.pause(); crowdSound1.currentTime = 0; }
            if (!crowdSound2.paused) { crowdSound2.pause(); crowdSound2.currentTime = 0; }
            stopCrowdFolder();
            // Oyun bitiş sesi çal
            if (!sfxMuted) {
                gameFinishSound.currentTime = 0;
                gameFinishSound.play().catch(e => console.log('Oyun bitiş sesi çalınamadı:', e));
            }
            

            
            // Arkaplanı karart
            const dim = document.getElementById('dim-overlay');
            if (dim) dim.style.display = 'block';

            // Tebrik mesajını göster - topluluk sayısını göster
            createPixelText(`${communitySize} KİSİ KATILDI`, congratulationsDivs[2]);
            congratulations.style.display = 'block';
            
            // İpucu metnini göster (Karma Suture ile yazı)
            const hintEl = document.getElementById('hint-text');
            if (hintEl) {
                hintEl.textContent = 'ipucu: daha hızlı topluluk oluşturmak için sentient maskotunun belirdiği binaları hedef alın.';
            }

            // Bitince maskot animasyonu ve solunda oyun logosunu göster
            showMaskotAnimation();
            // HTML'de zaten yan yana - ek ayar gerekmez
            
            // Sağ üstteki puan panelini gizle
            const infoPanel = document.querySelector('.info-panel');
            if (infoPanel) {
                infoPanel.style.display = 'none';
            }
            
            
                         console.log('Oyun bitti!');
             console.log('Toplam topluluk:', communitySize);
             console.log('Toplam tıklama:', clickCount);
             console.log('Final puan:', score);
             
                          // OYNA butonunu gizle (oyun bittiğinde)
              gameTitle.parentElement.style.display = 'none';
              
              
             
                           // Paylaşım butonunu göster
              const shareButton = document.querySelector('.share-button');
              if (shareButton) {
                  shareButton.style.display = 'block';
              }
              
              if (playAgainText) {
                  playAgainText.style.display = 'block';
              }
        }
    }
    
         // Oyun sıfırlama fonksiyonu
     function resetGame() {
         gameWon = false;
         gameStarted = false;
         countdown = 30;
         clickCount = 0;
         communitySize = 0;

         createPixelText('0', communityCount);
         createPixelText('0', clickCountDisplay);

         createPixelText('30', countdownTimer);
         
         // Tüm kalabalık seslerini durdur
         if (typeof crowdSound !== 'undefined' && !crowdSound.paused) { crowdSound.pause(); crowdSound.currentTime = 0; }
         if (typeof crowdSound1 !== 'undefined' && !crowdSound1.paused) { crowdSound1.pause(); crowdSound1.currentTime = 0; }
         if (typeof crowdSound2 !== 'undefined' && !crowdSound2.paused) { crowdSound2.pause(); crowdSound2.currentTime = 0; }
         stopCrowdFolder();
         
         // NPC'leri temizle
         npcsContainer.innerHTML = '';
         
         // Karartmayı kaldır
         const dim = document.getElementById('dim-overlay');
         if (dim) dim.style.display = 'none';
         
         // Maskot sistemini durdur
         hideMaskotFromBuilding();
         
         // Explosion seviyesini sıfırla
         lastExplosionLevel = 0;
         
         // Işıkları kapat
         discordLight.style.display = 'none';
         xLight.style.display = 'none';
         telegramLight.style.display = 'none';
         sentientLight.style.display = 'none';
         discordLightOn = false;
         xLightOn = false;
         telegramLightOn = false;
         sentientLightOn = false;
         
                   // OYNA yazısını göster
          gameTitle.parentElement.style.display = 'block';
          
          
         
         // Tebrik mesajını gizle
         congratulations.style.display = 'none';
         
         // Info paneli tekrar göster
         const infoPanel = document.querySelector('.info-panel');
         if (infoPanel) {
             infoPanel.style.display = 'block';
         }
         
                   // Paylaşım butonunu gizle (sadece yeni oyun başladığında)
          const shareButton = document.querySelector('.share-button');
          if (shareButton) {
              shareButton.style.display = 'none';
          }
          
          // Tekrar Oyna butonunu gizle
          if (playAgainText) {
              playAgainText.style.display = 'none';
          }
         
         // Final skoru koru - sıfırlama
         if (finalScore.innerHTML !== '') {
             // Final skor varsa koru
             console.log('Final skor korunuyor:', finalScore.innerHTML);
         }

         hideMaskotAnimation();
     }
    
    // Oyun başlatma fonksiyonu
    function startGame() {
        if (gameStarted) return;
        
        gameStarted = true;
        gameWon = false;
        countdown = 30;
        clickCount = 0;
        communitySize = 0;

        createPixelText('0', communityCount);
        createPixelText('0', clickCountDisplay);

        
        // NPC'leri temizle
        npcsContainer.innerHTML = '';
        
        // Tüm kalabalık seslerini durdur (yeni oyun)
        if (typeof crowdSound !== 'undefined' && !crowdSound.paused) { crowdSound.pause(); crowdSound.currentTime = 0; }
        if (typeof crowdSound1 !== 'undefined' && !crowdSound1.paused) { crowdSound1.pause(); crowdSound1.currentTime = 0; }
        if (typeof crowdSound2 !== 'undefined' && !crowdSound2.paused) { crowdSound2.pause(); crowdSound2.currentTime = 0; }
        stopCrowdFolder();
        
        // Geri sayımı başlat
        countdownInterval = setInterval(updateCountdown, 1000);
        
        // Maskot sistemini başlat
        setTimeout(() => {
            if (!gamePaused) showMaskotOnBuilding();
        }, 2000); // 2 saniye sonra ilk maskot

        // (Devre dışı) Menü sesi başlangıçta
        // menuSound.currentTime = 0;
        // menuSound.play().catch(()=>{});

        // (Devre dışı) Menü sesi tekrar
        // menuSound.currentTime = 0;
        // menuSound.play().catch(()=>{});
        
        // OYNA yazısını gizle
        gameTitle.parentElement.style.display = 'none';
        if (highScoresPanel) {
            highScoresPanel.style.display = 'none';
        }

        hideMaskotAnimation();
    }
    
         // Skorları koruyarak yeni oyun başlatma fonksiyonu
     function startNewGameWithoutResettingScore() {
         if (gameStarted) return;
         
         gameStarted = true;
         gameWon = false;
         countdown = 30;
         clickCount = 0;
         communitySize = 0;
         // score = 0; // Skoru sıfırlama
         createPixelText('0', communityCount);
         createPixelText('0', clickCountDisplay);
         // createPixelText('0', scoreDisplay); // Skoru sıfırlama
         createPixelText('30', countdownTimer);
         
         // NPC'leri temizle
         npcsContainer.innerHTML = '';
         
         // Kalabalık sesini durdur (yeni oyun)
         if (typeof crowdSound !== 'undefined' && !crowdSound.paused) {
             crowdSound.pause();
             crowdSound.currentTime = 0;
         }
         
         // Geri sayımı başlat
         countdownInterval = setInterval(updateCountdown, 1000);
         
         // OYNA yazısını gizle
         gameTitle.parentElement.style.display = 'none';
         if (highScoresPanel) {
             highScoresPanel.style.display = 'none';
         }
         
         
                  // Paylaşım butonunu gizle (yeni oyun başladığında)
         const shareButton = document.querySelector('.share-button');
         if (shareButton) {
             shareButton.style.display = 'none';
         }
         
         // Tekrar Oyna butonunu gizle
         if (playAgainText) {
             playAgainText.style.display = 'none';
         }
         
        console.log('Yeni oyun başladı! Skorlar korunuyor!');
    }
    
    function cmToPx(cm){ return cm * 37.7952755906; }

    // Maskot bina mekaniklerini yönet
    function showMaskotOnBuilding() {
        if (!gameStarted || gamePaused) return;
        
        // Rastgele bir bina seç
        const buildings = ['discord', 'x', 'telegram', 'sentient'];
        const randomBuilding = buildings[Math.floor(Math.random() * buildings.length)];
        currentMaskotBuilding = randomBuilding;
        
         // Maskot görselini sahneye yerleştir ve tıklama alanına göre hizala
        const scene = document.getElementById('game-scene');
        const clickAreaMap = {
            discord: discordClickArea,
            x: xClickArea,
            telegram: telegramClickArea,
            sentient: sentientClickArea
        };
        const anchorEl = clickAreaMap[randomBuilding];
        if (scene && anchorEl) {
            const maskotIndicator = document.createElement('img');
            maskotIndicator.id = 'maskot-indicator';
            maskotIndicator.style.position = 'absolute';
            maskotIndicator.style.width = '200px';
            maskotIndicator.style.height = 'auto';
            maskotIndicator.style.zIndex = '100';
            maskotIndicator.style.opacity = '0.9';
            maskotIndicator.style.pointerEvents = 'none';
            scene.appendChild(maskotIndicator);

            const sceneRect = scene.getBoundingClientRect();
            const anchorRect = anchorEl.getBoundingClientRect();

            // Animasyonu başlat (ilk kareyi hemen set eder)
            startMaskotAnimation(maskotIndicator);

            // Görsel ölçümleri ilk kare yerleşince hesapla ve sahne içine klampla
            requestAnimationFrame(() => {
                const maskotRect = maskotIndicator.getBoundingClientRect();
                const maskotW = maskotRect.width || 200;
                const maskotH = maskotRect.height || 200;

                // Tıklama alanının tepe noktası üzerine, yatayda ortalayarak yerleştir
                let leftPx = (anchorRect.left - sceneRect.left) + (anchorRect.width - maskotW) / 2;
                let topPx  = (anchorRect.top  - sceneRect.top) - maskotH - 10; // 10px yukarı tampon

                // Binalara göre yatay ofset (sağa +50px)
                const maskotOffsetX = { discord: 50, x: 50, telegram: 50, sentient: 50 };
                leftPx += maskotOffsetX[randomBuilding] || 0;

                // Sahne sınırları içinde kal
                leftPx = Math.max(0, Math.min(leftPx, sceneRect.width - maskotW));
                topPx  = Math.max(0, Math.min(topPx,  sceneRect.height - maskotH));

            maskotIndicator.style.left = leftPx + 'px';
            maskotIndicator.style.top  = topPx + 'px';
            });

            // Maskot belirme sesi çal
            if (!sfxMuted) {
                maskotBelirmeSound.currentTime = 0;
                maskotBelirmeSound.play().catch(e => console.log('Maskot belirme sesi çalınamadı:', e));
            }

            const duration = 1000 + Math.random() * 2000; // 1-3 saniye
            maskotTimeoutVisible = setTimeout(() => {
                hideMaskotFromBuilding();
                maskotTimeoutNext = setTimeout(() => { if (!gamePaused) showMaskotOnBuilding(); }, 2000 + Math.random() * 3000);
            }, duration);
        }
    }
    
    // Maskot animasyonu başlat
    function startMaskotAnimation(imgElement) {
        let currentFrame = 1;
        const totalFrames = 60;
        let animationInterval;
        
        function updateFrame() {
            const frameNumber = String(currentFrame).padStart(3, '0');
            imgElement.src = `ezgif-split/ezgif-frame-${frameNumber}.png`;
            currentFrame++;
            if (currentFrame > totalFrames) {
                currentFrame = 1; // Loop başa dön
            }
        }
        
        // İlk frame'i ayarla
        updateFrame();
        
        // 100ms'de bir frame değiştir
        animationInterval = setInterval(updateFrame, 100);
        
        // Element kaldırıldığında animasyonu durdur
        imgElement.animationInterval = animationInterval;
    }
    
    function hideMaskotFromBuilding() {
        const indicator = document.getElementById('maskot-indicator');
        if (indicator) {
            // Animasyonu durdur
            if (indicator.animationInterval) {
                clearInterval(indicator.animationInterval);
            }
            indicator.remove();
        }
        currentMaskotBuilding = null;
        if (maskotTimeoutVisible) { clearTimeout(maskotTimeoutVisible); maskotTimeoutVisible = null; }
        if (maskotTimeoutNext) { clearTimeout(maskotTimeoutNext); maskotTimeoutNext = null; }
    }
    
    // Sayfa yüklendiğinde yüksek puanları göster
    // displayHighScores(); // skor sistemi kaldırıldı
    
    // OYNA butonuna tıklama
    gameTitle.parentElement.addEventListener('click', function() {
        if (!sfxMuted) { startSound.currentTime = 0; startSound.play().catch(()=>{}); }
        // Eğer oyun bittiyse ve tebrik mesajı görünüyorsa, oyunu sıfırla
        if (gameWon && congratulations.style.display === 'block') {
            resetGame();
        } else if (gameWon && congratulations.style.display === 'none') {
            // Oyun bittiyse ama tebrik mesajı gizliyse, yeni oyun başlat
            // Skorları koruyarak yeni oyun başlat
            startNewGameWithoutResettingScore();
        } else {
            // Paused ise devam et, değilse başlat
            if (gamePaused) {
                gamePaused = false;
            } else {
                startGame();
            }
        }
    });
    

     // Tekrar Oyna butonuna tıklama
     playAgainText.addEventListener('click', function() {
         if (!sfxMuted) { startSound.currentTime = 0; startSound.play().catch(()=>{}); }
         resetGame();
         startGame();
         playAgainText.style.display = 'none';
     });
     
     // Enter tuşu ile durdur/devam et
     document.addEventListener('keydown', function(e){
         if (e.key === 'Enter') {
             if (!gameStarted || gameWon) return;
             gamePaused = !gamePaused;
             console.log(gamePaused ? '⏸ Oyun duraklatıldı' : '▶ Oyun devam ediyor');
             if (gamePaused) {
                 hideMaskotFromBuilding();
                 if (pauseMenu) pauseMenu.style.display = 'none';
             } else {
                 showMaskotOnBuilding();
             }
         }
         if (e.key === 'Escape') {
             if (!gameStarted || gameWon) return;
             gamePaused = !gamePaused;
             if (gamePaused) {
                 hideMaskotFromBuilding();
                 renderPauseMenu();
                 if (pauseMenu) pauseMenu.style.display = 'block';
                 const dim = document.getElementById('dim-overlay');
                 if (dim) { dim.style.display = 'block'; dim.style.background = 'rgba(0,0,0,0.5)'; }
             } else {
                 if (pauseMenu) pauseMenu.style.display = 'none';
                 const dim = document.getElementById('dim-overlay');
                 if (dim) dim.style.display = 'none';
                 showMaskotOnBuilding();
             }
         }
     });
    // Enter sonrası PAUSE yazısını ekranda göster/gizle
    document.addEventListener('keydown', function(e){
        if (e.key === 'Enter') {
            const pauseElId = 'pause-overlay';
            let pauseEl = document.getElementById(pauseElId);
            if (gamePaused) {
                if (!pauseEl) {
                    pauseEl = document.createElement('div');
                    pauseEl.id = pauseElId;
                    pauseEl.style.position = 'absolute';
                    pauseEl.style.top = '10%';
                    pauseEl.style.left = '50%';
                    pauseEl.style.transform = 'translateX(-50%)';
                    pauseEl.style.zIndex = '30';
                    document.body.appendChild(pauseEl);
                }
                createPixelText('PAUSE', pauseEl, 'pixel-text', 64);
                if (pauseMenu) pauseMenu.style.display = 'none';
            } else if (pauseEl) {
                pauseEl.remove();
            }
        }
    });

    function renderPauseMenu(){
        if (!pauseMenu) return;
        pauseMenu.innerHTML = '';
        // DEVAM
        const r = document.createElement('div');
        createPixelText('DEVAM', r, 'pixel-text', 32);
        r.style.cursor = 'pointer';
        r.addEventListener('click', ()=>{
            gamePaused = false;
            const overlay = document.getElementById('pause-overlay');
            if (overlay) overlay.remove();
            pauseMenu.style.display = 'none';
            const dim = document.getElementById('dim-overlay');
            if (dim) dim.style.display = 'none';
            showMaskotOnBuilding();
        });
        pauseMenu.appendChild(r);
        // MÜZİK AÇIK/KAPALI
        const m = document.createElement('div');
        const musicText = isMusicMuted ? 'MUZIK KAPALI' : 'MUZIK ACIK';
        createPixelText(musicText, m, 'pixel-text', 32);
        m.style.cursor = 'pointer';
        m.addEventListener('click', ()=>{
            isMusicMuted = !isMusicMuted;
            menuSound.muted = isMusicMuted;
            renderPauseMenu();
        });
        pauseMenu.appendChild(m);
        // EFEKT AÇIK/KAPALI
        const s = document.createElement('div');
        const sfxText = sfxMuted ? 'EFEKT KAPALI' : 'EFEKT ACIK';
        createPixelText(sfxText, s, 'pixel-text', 32);
        s.style.cursor = 'pointer';
        s.addEventListener('click', ()=>{
            sfxMuted = !sfxMuted;
            renderPauseMenu();
        });
        pauseMenu.appendChild(s);
    }
    
    // Yüksek puanlar panelini göster/gizle
    if (highScoresPanel) {
        highScoresPanel.addEventListener('click', function() {
            if (highScoresPanel.style.display === 'block') {
                highScoresPanel.style.display = 'none';
            } else {
                highScoresPanel.style.display = 'block';
            }
        });
    }
    
         // Discord binası tıklama
     discordClickArea.addEventListener('click', function() {
         if (!gameStarted || gameWon) return;
         
         clickSound.play().catch(e => console.log('Ses çalınamadı:', e));
         clickCount++;
         createPixelText(clickCount.toString(), clickCountDisplay);

                 // Maskot bonusu kontrol et
        let npcMultiplier = 0.5; // Animasyon yokken daha az
        if (currentMaskotBuilding === 'discord') {
            npcMultiplier = 5; // 5x bonus
            console.log('Maskot bonusu aktif! Discord için 5x takipçi!');
        }
         
         // Işığı yak
         discordLight.style.display = 'block';
         discordLightOn = true;
         
         // 500ms sonra söndür
         setTimeout(() => {
             discordLight.style.display = 'none';
             discordLightOn = false;
         }, 500);
         
         checkNPCSpawn(npcMultiplier);
     });
    
         // X binası tıklama
     xClickArea.addEventListener('click', function() {
         if (!gameStarted || gameWon) return;
         
         clickSound.play().catch(e => console.log('Ses çalınamadı:', e));
         clickCount++;
         createPixelText(clickCount.toString(), clickCountDisplay);

                 // Maskot bonusu kontrol et
        let npcMultiplier = 0.5; // Animasyon yokken daha az
        if (currentMaskotBuilding === 'x') {
            npcMultiplier = 5; // 5x bonus
            console.log('Maskot bonusu aktif! X için 5x takipçi!');
        }
         
         // Işığı yak
         xLight.style.display = 'block';
         xLightOn = true;
         
         // 500ms sonra söndür
         setTimeout(() => {
             xLight.style.display = 'none';
             xLightOn = false;
         }, 500);
         
         checkNPCSpawn(npcMultiplier);
     });
    
         // Telegram binası tıklama
     telegramClickArea.addEventListener('click', function() {
         if (!gameStarted || gameWon) return;
         
         clickSound.play().catch(e => console.log('Ses çalınamadı:', e));
         clickCount++;
         createPixelText(clickCount.toString(), clickCountDisplay);

                 // Maskot bonusu kontrol et
        let npcMultiplier = 0.5; // Animasyon yokken daha az
        if (currentMaskotBuilding === 'telegram') {
            npcMultiplier = 5; // 5x bonus
            console.log('Maskot bonusu aktif! Telegram için 5x takipçi!');
        }
         
         // Işığı yak
         telegramLight.style.display = 'block';
         telegramLightOn = true;
         
         // 500ms sonra söndür
         setTimeout(() => {
             telegramLight.style.display = 'none';
             telegramLightOn = false;
         }, 500);
         
         checkNPCSpawn(npcMultiplier);
     });
    
         // Sentient binası tıklama
     sentientClickArea.addEventListener('click', function() {
         if (!gameStarted || gameWon) return;
         
         clickSound.play().catch(e => console.log('Ses çalınamadı:', e));
         clickCount++;
         createPixelText(clickCount.toString(), clickCountDisplay);

                 // Maskot bonusu kontrol et
        let npcMultiplier = 0.5; // Animasyon yokken daha az
        if (currentMaskotBuilding === 'sentient') {
            npcMultiplier = 5; // 5x bonus
            console.log('Maskot bonusu aktif! Sentient için 5x takipçi!');
        }
         
         // Işığı yak
         sentientLight.style.display = 'block';
         sentientLightOn = true;
         
         // 500ms sonra söndür
         setTimeout(() => {
             sentientLight.style.display = 'none';
             sentientLightOn = false;
         }, 500);
         
         checkNPCSpawn(npcMultiplier);
     });
    
    // Sayfa yüklendiğinde PNG karakterlerle yazıları oluştur
    console.log('🎯 OYNA yazısı oluşturuluyor...');
    
    // OYNA yazısını piksel font ile yaz
    if (gameTitle) {
        createPixelText('OYNA', gameTitle, 'pixel-text', 48);
    }
    if (gameDescription) {
        gameDescription.textContent = 'hey fenomen! bakalım yaptığın paylaşımlarla ne kadar sentient agi topluluğu oluşturabileceksin! 😄🚀\nsosyal medya binalarını tıklayarak paylaşımlarını yap, bakalım insanları etkileyebilecek misin.\nby @osmans87';
        // Tıklamayı absorbe et; üstteki OYNA click'ine gitmesin
        gameDescription.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault(); });
        gameDescription.addEventListener('mousedown', function(e){ e.stopPropagation(); });
        gameDescription.addEventListener('mouseup', function(e){ e.stopPropagation(); });
        gameDescription.addEventListener('touchstart', function(e){ e.stopPropagation(); }, { passive: true });
        gameDescription.addEventListener('touchend', function(e){ e.stopPropagation(); }, { passive: true });
    }

    createPixelText('PAYLAŞIM ADETİ:', tiklamaLabel);
    createPixelText('TOPLULUK SAYISI:', toplulukLabel);
    createPixelText('0', communityCount);
    createPixelText('0', clickCountDisplay);

    createPixelText('30', countdownTimer);
    
    // Tebrik mesajı yazılarını da PNG karakterlerle oluştur
    const congratulationsDivs = congratulations.querySelectorAll('div');
    createPixelText('TEBRİKLER!', congratulationsDivs[0]);
    createPixelText('SAYENDE TOPLULUGA', congratulationsDivs[1]);
    createPixelText('0 KİSİ KATILDI', congratulationsDivs[2]);
    createPixelText('', finalScore); // Boş bırak
    

     // Tekrar Oyna butonunu pixel font ile yaz
     createPixelText('TEKRAR OYNA', playAgainText);
    
    // En YUKSEK SKORLAR linkini yaz ve tıklayınca paneli aç
    if (typeof viewHighScores !== 'undefined' && viewHighScores) {
        createPixelText('EN YUKSEK SKORLAR', viewHighScores, 'pixel-text', 18);
        viewHighScores.addEventListener('click', function() {
            if (highScoresPanel) {
                highScoresPanel.style.display = 'block';
            }
        });
    }

    const musicToggle = document.getElementById('music-toggle');
    const sfxToggle = document.getElementById('sfx-toggle');
    let isMusicMuted = false;
    let sfxMuted = false;

    function renderMusicToggle() {
        if (!musicToggle) return;
        musicToggle.innerHTML = '';
        const label = isMusicMuted ? 'MUZIK: KAPALI' : 'MUZIK: ACIK';
        createPixelText(label, musicToggle, 'pixel-text', 20);
    }
    function renderSfxToggle() {
        if (!sfxToggle) return;
        sfxToggle.innerHTML = '';
        const label = sfxMuted ? 'EFEKT: KAPALI' : 'EFEKT: ACIK';
        createPixelText(label, sfxToggle, 'pixel-text', 20);
    }

    if (musicToggle) {
        renderMusicToggle();
        musicToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            isMusicMuted = !isMusicMuted;
            menuSound.muted = isMusicMuted;
            renderMusicToggle();
        });
    }
    if (sfxToggle) {
        renderSfxToggle();
        sfxToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            sfxMuted = !sfxMuted;
            renderSfxToggle();
        });
    }

    // Hover sesleri (başlangıç ekranındaki öğeler)
    const hoverPreSound = new Audio('ses/Pause.wav');
    
    // Explosion sesleri
    const explosionSound1 = new Audio('ses/Bonus-Explosion-1.wav');
    const explosionSound3 = new Audio('ses/Bonus-Explosion-3.wav');
    const explosionSound5 = new Audio('ses/Bonus-Explosion-5.wav');
    
    // Maskot belirme sesi
    const maskotBelirmeSound = new Audio('ses/maskotbelirme.wav');
    
    // Kombo/milestone sesleri kaldırıldı
    
    // Kalabalık klasörü sesleri (>=50 kişi olduğunda döngü)
    const crowdFolderFiles = [
        'ses/kalabalık/kalabalık1_join (1).mp3'
    ];
    const crowdFolderAudios = crowdFolderFiles.map(src => {
        const a = new Audio(src);
        a.loop = true;
        a.volume = 0.5;
        return a;
    });
    function startCrowdFolder() {
        if (sfxMuted) return;
        crowdFolderAudios.forEach(a => { if (a.paused) { a.currentTime = 0; a.play().catch(()=>{}); } });
    }
    function stopCrowdFolder() {
        crowdFolderAudios.forEach(a => { if (!a.paused) { a.pause(); a.currentTime = 0; } });
    }
    function startCrowdSubset(maxCount) {
        if (sfxMuted) return;
        const count = Math.min(maxCount, crowdFolderAudios.length);
        const targetVol = communitySize >= 200 ? 0.8 : (communitySize >= 100 ? 0.65 : 0.5);
        crowdFolderAudios.forEach((a, idx) => {
            if (idx < count) {
                a.volume = targetVol;
                if (a.paused) { a.currentTime = 0; a.play().catch(()=>{}); }
            } else {
                if (!a.paused) { a.pause(); a.currentTime = 0; }
            }
        });
    }

    // Oyun bitiş sesi
    const gameFinishSound = new Audio('ses/gamefinish.wav');
    
    // Explosion seslerini kontrol et
    let lastExplosionLevel = 0; // Son çalan explosion seviyesi
    function checkExplosionSounds() {
        if (sfxMuted) return;
        
        // 200, 400, 600 kişide explosion sesleri
        if (communitySize >= 600 && lastExplosionLevel < 3) {
            explosionSound5.currentTime = 0;
            explosionSound5.play().catch(e => console.log('Explosion 5 sesi çalınamadı:', e));
            lastExplosionLevel = 3;
            console.log('🎆 600 kişi! Explosion-5 sesi çalındı!');
        } else if (communitySize >= 400 && lastExplosionLevel < 2) {
            explosionSound3.currentTime = 0;
            explosionSound3.play().catch(e => console.log('Explosion 3 sesi çalınamadı:', e));
            lastExplosionLevel = 2;
            console.log('🎆 400 kişi! Explosion-3 sesi çalındı!');
        } else if (communitySize >= 200 && lastExplosionLevel < 1) {
            explosionSound1.currentTime = 0;
            explosionSound1.play().catch(e => console.log('Explosion 1 sesi çalınamadı:', e));
            lastExplosionLevel = 1;
            console.log('🎆 200 kişi! Explosion-1 sesi çalındı!');
        }
        
        // 1000 NPC puanı için özel ses
        if (communitySize >= 1000 && !checkExplosionSounds.played1000) {
            const a = new Audio('ses/1000puan.wav');
            a.volume = 1.0;
            a.play().catch(()=>{});
            checkExplosionSounds.played1000 = true;
        }
    }
    
    // Kalabalık seslerini kontrol et (>=50 kişi: klasör sesleri döngü)
    function checkCrowdSounds() {
        if (sfxMuted) return;
        if (communitySize >= 200) {
            // Hepsi
            startCrowdSubset(Number.POSITIVE_INFINITY);
        } else if (communitySize >= 100) {
            // İlk 4
            startCrowdSubset(4);
        } else if (communitySize >= 50) {
            // İlk 2
            startCrowdSubset(2);
        } else {
            stopCrowdFolder();
        }
        
        // 1000 barajı aşılırsa 1000puan sesini tekrar tetiklemeye izin ver (yeni oyunda)
        if (communitySize < 1000) {
            checkExplosionSounds.played1000 = false;
        }
    }
    function attachHoverSound(el){
        if (!el) return;
        el.addEventListener('mouseenter', ()=>{ if (!sfxMuted){ hoverPreSound.currentTime = 0; hoverPreSound.play().catch(()=>{}); } });
    }
    attachHoverSound(gameTitle.parentElement);
    attachHoverSound(musicToggle);
    attachHoverSound(sfxToggle);

    // playRandomFrom'u sfxMute desteğiyle güncelle
    const _playRandomFrom = playRandomFrom;
    playRandomFrom = function(list, volume=0.8){
        if (sfxMuted) return; _playRandomFrom(list, volume);
    };
    
    const maskotAnim = document.getElementById('maskot-anim');
    const maskotAnimImg = document.getElementById('maskot-anim-img');
    if (maskotAnim) { maskotAnim.style.display = 'none'; }
    let maskotFrames = Array.from({length: 60}, (_, i) => {
        const n = (i+1).toString().padStart(3, '0');
        return `ezgif-split/ezgif-frame-${n}.png`;
    });
    let maskotAnimTimer = null;
    let maskotFrameIndex = 0;
    let processedMaskotFrames = [];

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    function chromaKeyBlackToAlpha(img, threshold = 24) {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i+1], b = data[i+2];
            if (r < threshold && g < threshold && b < threshold) {
                data[i+3] = 0; // alpha
            }
        }
        ctx.putImageData(imageData, 0, 0);
        return canvas.toDataURL('image/png');
    }

    async function preloadProcessedMaskotFrames() {
        try {
            const imgs = await Promise.all(maskotFrames.map(loadImage));
            processedMaskotFrames = imgs.map(img => chromaKeyBlackToAlpha(img));
            console.log('Maskot animasyon kareleri hazır (transparan).');
        } catch (e) {
            console.log('Maskot kareleri hazırlanamadı:', e);
        }
    }

    function showMaskotAnimation() {
        if (!maskotAnim || !maskotAnimImg) return;
        maskotAnim.style.display = 'flex';
        // CSS'teki ayarları kullan - sadece göster
        // maskot solda, logo sağda (CSS order ile ayarlandı)
        maskotFrameIndex = 0;
        if (maskotAnimTimer) clearInterval(maskotAnimTimer);
        maskotAnimTimer = setInterval(() => {
            const list = processedMaskotFrames.length ? processedMaskotFrames : maskotFrames;
            maskotAnimImg.src = list[maskotFrameIndex % list.length];
            maskotFrameIndex++;
        }, 80);
    }
    function hideMaskotAnimation() {
        if (!maskotAnim) return;
        maskotAnim.style.display = 'none';
        if (maskotAnimTimer) { clearInterval(maskotAnimTimer); maskotAnimTimer = null; }
    }
    
    console.log('Oyun sistemi hazır! OYNA düğmesine basın!');
});
