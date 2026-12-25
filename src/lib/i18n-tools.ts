import { WAVE2_I18N_SLUGS, WAVE2_TRANSLATIONS } from './i18n-tools-wave2';

export const SUPPORTED_LANGS = ['es', 'pt', 'de', 'fr', 'ja', 'ko'] as const;
export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

export const I18N_TOOL_SLUGS = [
  'ble_rssi_meter',
  'sensor_dust_visualizer',
  'resistor_camera_id',
  'webcam_heart_rate_ppg',
  'vibration_motor_test',
  'stroboscope_tachometer',
  'visual_acuity_snellen',
  'spatial_audio_seal_tester',
  'gpu_thermal_throttling_test',
  'oled_burn_in_fixer',
  'oled_burnin_protector',
  'flicker_fusion_threshold',
  'mandi_chest_lucky_picker',
  'touchpad_gesture_heatmap',
  'mic_spectrum_analyzer',
  ...WAVE2_I18N_SLUGS,
] as const;

export const UI_LABELS: Record<
  SupportedLang,
  {
    runsInBrowser: string;
    free: string;
    scrollToApp: string;
    quickSummary: string;
    howToUse: string;
    languagesLabel: string;
    presetsLabel: string;
  }
> = {
  es: {
    runsInBrowser: 'Se ejecuta en el navegador',
    free: 'Gratis',
    scrollToApp: 'Ir a la herramienta',
    quickSummary: 'Resumen rapido',
    howToUse: 'Como usar esta herramienta',
    languagesLabel: 'Idioma:',
    presetsLabel: 'Preajustes:',
  },
  pt: {
    runsInBrowser: 'Executa no navegador',
    free: 'Gratis',
    scrollToApp: 'Ir para a ferramenta',
    quickSummary: 'Resumo rapido',
    howToUse: 'Como usar esta ferramenta',
    languagesLabel: 'Idioma:',
    presetsLabel: 'Predefinicoes:',
  },
  de: {
    runsInBrowser: 'Lauft direkt im Browser',
    free: 'Kostenlos',
    scrollToApp: 'Direkt zum Tool',
    quickSummary: 'Kurzzusammenfassung',
    howToUse: 'Anleitung',
    languagesLabel: 'Sprache:',
    presetsLabel: 'Voreinstellungen:',
  },
  fr: {
    runsInBrowser: 'Execution locale dans le navigateur',
    free: 'Gratuit',
    scrollToApp: 'Acceder a l outil',
    quickSummary: 'Resume rapide',
    howToUse: 'Guide d utilisation',
    languagesLabel: 'Langue :',
    presetsLabel: 'Preconfigurations :',
  },
  ja: {
    runsInBrowser: 'ブラウザ内でローカル実行',
    free: '無料',
    scrollToApp: 'ツールへ移動',
    quickSummary: '概要',
    howToUse: '使い方ガイド',
    languagesLabel: '言語:',
    presetsLabel: 'プリセット:',
  },
  ko: {
    runsInBrowser: '브라우저에서 로컬 실행',
    free: '무료',
    scrollToApp: '도구로 이동',
    languagesLabel: '언어:',
    presetsLabel: '프리셋:',
    quickSummary: '핵심 요약',
    howToUse: '사용 방법',
  },
};

export interface LocalizedToolEntry {
  name: string;
  description: string;
  quickAnswer: string;
  howTo: Array<{ name: string; text: string }>;
}

const TOOL_TRANSLATIONS: Record<string, Record<SupportedLang, LocalizedToolEntry>> = {
  ble_rssi_meter: {
    es: {
      name: 'Medidor Bluetooth RSSI y Rastreador BLE',
      description: 'Mide la intensidad de senal Bluetooth RSSI en dBm desde Chrome o Edge para localizar dispositivos BLE y calcular distancia relativa localmente.',
      quickAnswer: 'Este medidor Bluetooth RSSI utiliza Web Bluetooth en Chrome y Edge para leer niveles de potencia en dBm en tiempo real y estimar proximidad sin subir datos.',
      howTo: [
        { name: 'Abre en Chrome o Edge con Bluetooth activo', text: 'Pulsa Scan para seleccionar tu auricular o baliza BLE en el selector seguro del navegador.' },
        { name: 'Sigue el aumento de dBm hacia cero', text: 'Valores cercanos a -45 dBm indican proximidad inmediata, mientras que -85 dBm senalan senal debil.' },
      ],
    },
    pt: {
      name: 'Medidor de Sinal Bluetooth RSSI BLE',
      description: 'Meça a forca de sinal Bluetooth RSSI em dBm no Chrome ou Edge para localizar fones, rastreadores e beacons BLE localmente no navegador.',
      quickAnswer: 'Este rastreador Bluetooth RSSI usa Web Bluetooth no navegador para ler potencia em dBm e estimar distancia relativa pelo modelo de perda de percurso sem enviar dados.',
      howTo: [
        { name: 'Use Chrome ou Edge com Bluetooth ligado', text: 'Clique em Scan e selecione o acessorio BLE ativo na lista de dispositivos do navegador.' },
        { name: 'Observe a leitura de dBm ao caminhar', text: 'Quanto menor o numero negativo (por exemplo -45 dBm), mais perto voce esta do aparelho.' },
      ],
    },
    de: {
      name: 'Bluetooth RSSI Signalstarke & Beacon Finder',
      description: 'Messen Sie Bluetooth LE RSSI-Signalstarken in dBm direkt in Chrome oder Edge, um verlorene BLE-Gerate und Beacons lokal zu orten.',
      quickAnswer: 'Dieser Web-Bluetooth-Diagnosetester liest RSSI-Werte in dBm lokal im Browser aus und berechnet die relative Entfernung uber Pfadverlustmodelle ohne Serverubertragung.',
      howTo: [
        { name: 'In Chrome oder Edge mit aktivem Bluetooth offnen', text: 'Klicken Sie auf Scan und wahlen Sie Ihr BLE-Gerat oder Beacon im Browser-Dialog aus.' },
        { name: 'Steigende dBm-Werte verfolgen', text: 'Werte um -45 dBm bedeuten direkte Nahe, unter -85 dBm liegt eine starke Dampfung vor.' },
      ],
    },
    fr: {
      name: 'Mesureur de Signal Bluetooth RSSI BLE',
      description: 'Analysez la puissance du signal Bluetooth RSSI en dBm dans Chrome ou Edge pour localiser des balises BLE ou ecouteurs localement.',
      quickAnswer: 'Cet outil Web Bluetooth mesure le niveau RSSI en dBm dans votre navigateur et estime la proximite relative selon le modele de perte de trajet sans envoi serveur.',
      howTo: [
        { name: 'Ouvrir dans Chrome ou Edge avec Bluetooth actif', text: 'Cliquez sur Scan puis autorisez l acces session a votre peripherique BLE.' },
        { name: 'Suivre l evolution vers 0 dBm', text: 'Rapprochez-vous tant que la valeur passe de -85 dBm vers -45 dBm.' },
      ],
    },
    ja: {
      name: 'Bluetooth RSSI 信号強度・BLEビーコン測定ツール',
      description: 'ChromeやEdge上で近くのBluetooth LE機器のRSSI信号強度(dBm)をリアルタイム表示し、相対距離をローカルで推定します。',
      quickAnswer: 'Web Bluetooth APIを使用して周囲のBLE機器やビーコンのRSSI値(dBm)をブラウザ内でローカル測定し、距離の目安と最大信号強度をリアルタイム確認できます。',
      howTo: [
        { name: 'ChromeまたはEdgeでBluetoothを有効化', text: 'Scanボタンを押して検出されたBLEデバイスや紛失した端末を選択します。' },
        { name: 'dBm値の上昇方向へ移動', text: '-85 dBmから-45 dBmへ近づくほど対象機器との距離が近くなります。' },
      ],
    },
    ko: {
      name: '블루투스 RSSI 신호 강도 측정기 및 BLE 추적기',
      description: 'Chrome 또는 Edge 브라우저에서 주변 Bluetooth LE 기기의 실시간 RSSI(dBm) 신호 세기를 측정하고 상대 거리를 로컬로 추정합니다.',
      quickAnswer: 'Web Bluetooth API를 통해 브라우저 메모리 내에서 BLE 기기의 RSSI 신호 강도(dBm)를 실시간으로 읽고 거리 감쇠 모델로 근접 여부를 분석합니다.',
      howTo: [
        { name: 'Chrome 또는 Edge에서 블루투스 활성화', text: 'Scan 버튼을 누르고 브라우저 장치 선택 창에서 대상 BLE 기기를 선택하세요.' },
        { name: '0 dBm에 가까워지는 방향 확인', text: '수치가 -85 dBm에서 -45 dBm으로 올라갈수록 기기와 가까워진 것입니다.' },
      ],
    },
  },
  sensor_dust_visualizer: {
    es: {
      name: 'Detector de Polvo en Sensor de Camara',
      description: 'Detecta motas de polvo, manchas de aceite y suciedad en sensores DSLR o mirrorless mediante ecualizacion de contraste local en tu navegador.',
      quickAnswer: 'Esta herramienta aplica ecualizacion extrema y deteccion de bordes sobre una foto blanca o de cielo tomada a f/16-f/22 para resaltar polvo en el sensor sin subir archivos.',
      howTo: [
        { name: 'Toma una foto plana a f/16 o f/22', text: 'Fotografia una superficie blanca o cielo uniforme desenfocado y carga el archivo localmente.' },
        { name: 'Aumenta contraste y filtro de mapa', text: 'Localiza las coordenadas de cada mancha oscura antes de usar un soplador de aire.' },
      ],
    },
    pt: {
      name: 'Detector de Poeira no Sensor da Camera',
      description: 'Localize poeira e manchas no sensor de cameras DSLR ou mirrorless aplicando realce de contraste e filtro de bordas diretamente no navegador.',
      quickAnswer: 'Esta ferramenta analisa uma foto uniforme tirada em abertura f/16-f/22 diretamente no navegador para revelar microparticulas no sensor sem enviar suas imagens.',
      howTo: [
        { name: 'Fotografe uma area clara em f/16-f/22', text: 'Carregue a imagem na ferramenta para mapear manchas escuras com precisao.' },
        { name: 'Use o mapa de coordenadas para limpeza', text: 'Identifique exatamente onde soprar ar seco com pera manual.' },
      ],
    },
    de: {
      name: 'Kamerasensor Staub- und Flecken-Tester',
      description: 'Erkennen Sie Staubflecken auf DSLR- und Systemkamera-Sensoren mithilfe lokaler Kontrastverstarkung und Histogramm-Analyse direkt im Browser.',
      quickAnswer: 'Dieses Diagnosetool verstarkt den Mikrokontrast einer bei f/16-f/22 aufgenommenen Referenzdatei lokal im Browser, sodass feine Sensorpartikel sofort sichtbar werden.',
      howTo: [
        { name: 'Helles Testfoto bei f/16-f/22 erstellen', text: 'Laden Sie die gleichmassige Aufnahme lokal hoch, um Sensorflecken hervorzuheben.' },
        { name: 'Fleckenkoordinaten vor Reinigung prufen', text: 'Nutzen Sie das eingeblendete Raster vor dem Einsatz eines Blasebalgs.' },
      ],
    },
    fr: {
      name: 'Detecteur de Poussiere sur Capteur Photo',
      description: 'Reperez facilement poussieres et taches sur capteurs reflex ou hybrides via egalisation de contraste executee localement dans le navigateur.',
      quickAnswer: 'Cet outil amplifie localement le contraste d une photo prise a f/16-f/22 afin de faire ressortir instantanement chaque poussiere sur votre capteur sans envoi externe.',
      howTo: [
        { name: 'Prenez une image claire a f/16-f/22', text: 'Importez votre cliché local pour reveler les taches du filtre passe-bas.' },
        { name: 'Localisez les zones avant nettoyage', text: 'Notez l emplacement exact des particules avant d utiliser une poire soufflante.' },
      ],
    },
    ja: {
      name: 'カメラセンサーゴミ・ダスト検出チェッカー',
      description: '絞りf/16〜f/22で撮影した白い基準写真から一眼レフ・ミラーレスのセンサーダストや油汚れをブラウザ上で高精度可視化します。',
      quickAnswer: 'f/16〜f/22で撮影した均一画像をブラウザ内でローカル強調処理し、通常は見落としやすいイメージセンサー上の微細なホコリやシミの位置を即座に特定できます。',
      howTo: [
        { name: 'f/16〜f/22で白い壁や青空を撮影', text: 'ピントを外して撮影した画像を読み込むだけで強調マップが表示されます。' },
        { name: 'ブロワー清掃前に座標を確認', text: '左右反転に注意しながらブロワーで安全に吹き飛ばしてください。' },
      ],
    },
    ko: {
      name: '카메라 센서 먼지 및 얼룩 탐지기',
      description: 'f/16~f/22 조리개로 촬영한 기준 이미지를 브라우저에서 로컬 대비 강조 처리해 DSLR 및 미러리스 센서 먼지를 즉시 찾아줍니다.',
      quickAnswer: '균일한 배경을 f/16~f/22로 촬영한 이미지를 서버 전송 없이 브라우저에서 대비 증폭하여 카메라 이미지 센서에 붙은 미세 먼지와 얼룩 위치를 시각화합니다.',
      howTo: [
        { name: 'f/16~f/22로 밝은 단색 배경 촬영', text: '초점을 흐리게 촬영한 사진을 업로드해 강조 맵을 확인하세요.' },
        { name: '청소 전 먼지 위치 좌표 확인', text: '블로워 작업 전 정확한 먼지 위치와 분포를 파악할 수 있습니다.' },
      ],
    },
  },
  resistor_camera_id: {
    es: {
      name: 'Calculadora y Escaner de Codigo de Resistencias',
      description: 'Decodifica resistencias de 4 y 5 bandas en ohmios y tolerancia al instante usando selectores de color o lupa de camara macro local.',
      quickAnswer: 'Esta herramienta calcula valores en ohmios y tolerancias para resistencias axiales de 4 y 5 bandas y ofrece lupa de camara local para leer franjas pequenas.',
      howTo: [
        { name: 'Elige modo de 4 o 5 bandas', text: 'Alinea la banda de tolerancia (oro, plata o marron separada) a la derecha.' },
        { name: 'Usa la camara macro o los selectores', text: 'Selecciona cada color para obtener el valor exacto en ohmios, k-ohmios o M-ohmios.' },
      ],
    },
    pt: {
      name: 'Leitor de Codigo de Cores de Resistores',
      description: 'Decodifique resistores de 4 e 5 faixas em ohms e tolerancia com zoom de camera macro ou seletores visuais diretamente no navegador.',
      quickAnswer: 'Este decodificador de resistores converte faixas de 4 e 5 cores em resistencia exata em ohms localmente, incluindo camera com zoom de ate 3x para pecas pequenas.',
      howTo: [
        { name: 'Escolha 4 ou 5 faixas', text: 'Posicione a faixa de tolerancia mais afastada no lado direito do componente.' },
        { name: 'Ajuste as cores nos menus', text: 'Consulte o valor em ohms, quilohms ou megaohms calculado instantaneamente.' },
      ],
    },
    de: {
      name: 'Widerstand Farbcode Scanner & Rechner',
      description: 'Berechnen Sie 4-Band- und 5-Band-Widerstandswerte in Ohm und Toleranz direkt im Browser inklusive zuschaltbarer Makro-Kameralupe.',
      quickAnswer: 'Dieses Werkzeug bestimmt Widerstandswerte und Toleranzen fur 4-Ring- und 5-Ring-Axialwiderstande lokal uber Auswahlmenus sowie optionale 1x-3x Kameravergrosserung.',
      howTo: [
        { name: '4-Band oder 5-Band Modus auswahlen', text: 'Legen Sie das abgesetzte Toleranzband (meist Gold oder Braun) nach rechts.' },
        { name: 'Farben ablesen und auswahlen', text: 'Erhalten Sie sofort exakte Ohm-, Kiloohm- oder Megaohm-Werte.' },
      ],
    },
    fr: {
      name: 'Decodeur et Loupe Code Couleur Resistance',
      description: 'Calculez instantanement la valeur en ohms et la tolerance des resistances a 4 et 5 anneaux avec zoom camera macro dans votre navigateur.',
      quickAnswer: 'Ce decodeur convertit les anneaux de couleur 4 et 5 bandes en resistance en ohms exacte directement dans le navigateur avec loupe camera macro integree.',
      howTo: [
        { name: 'Selectionner 4 ou 5 anneaux', text: 'Placez l anneau de tolerance espace a droite avant de lire de gauche a droite.' },
        { name: 'Utiliser la loupe ou les listes', text: 'Selectionnez chaque couleur pour afficher ohms, k-ohms ou M-ohms.' },
      ],
    },
    ja: {
      name: '抵抗カラーコード計算・カメラ拡大リーダー',
      description: '4バンドおよび5バンド抵抗器のカラーコードをオーム値・許容誤差へ即座に変換。最大3倍ズームのマクロカメラ拡大機能も搭載。',
      quickAnswer: '4帯・5帯のアキシャル抵抗カラーコードをブラウザ上でローカル判別し、抵抗値(Ω/kΩ/MΩ)と許容差を算出します。見分けにくい小型部品用のカメラ拡大表示も備えています。',
      howTo: [
        { name: '4バンドまたは5バンドを選択', text: '間隔の空いた誤差帯(金・銀など)を右側にして色を確認します。' },
        { name: 'カメラまたはプルダウンで色指定', text: '各帯の色を選ぶと即座に抵抗値と許容差が表示されます。' },
      ],
    },
    ko: {
      name: '저항 색띠 판독기 및 매크로 카메라 돋보기',
      description: '4밴드 및 5밴드 저항의 색상 코드를 정확한 옴(Ohm) 값과 오차 범위로 변환하며 브라우저 내 매크로 카메라 3배 확대를 지원합니다.',
      quickAnswer: '브라우저에서 4색띠 및 5색띠 저항 값을 즉시 계산하고 허용 오차를 표시합니다. 작은 저항 색띠 식별을 위한 1x-3x 로컬 카메라 확대 기능도 제공합니다.',
      howTo: [
        { name: '4밴드 또는 5밴드 모드 선택', text: '간격이 조금 더 벌어진 허용 오차 띠를 오른쪽에 두고 왼쪽부터 읽습니다.' },
        { name: '드롭다운 또는 확대 카메라 사용', text: '각 색상을 지정하면 옴/킬로옴/메가옴 수치가 즉시 계산됩니다.' },
      ],
    },
  },
  webcam_heart_rate_ppg: {
    es: {
      name: 'Medidor de Ritmo Cardiaco por Camara (rPPG)',
      description: 'Estima tu pulso en BPM mediante fotopletismografia remota por webcam localmente en el navegador sin grabar ni enviar video.',
      quickAnswer: 'Esta herramienta mide variaciones sutiles del canal verde en la piel usando fotopletismografia remota rPPG en memoria del navegador para estimar tus latidos por minuto.',
      howTo: [
        { name: 'Ubicate con buena iluminacion uniforme', text: 'Evita luces parpadeantes y manten la cara centrada frente a la camara durante 20-30 segundos.' },
        { name: 'Observa la onda de pulso y BPM', text: 'Espera a que la lectura se estabilice antes de registrar la frecuencia.' },
      ],
    },
    pt: {
      name: 'Medidor de Batimentos pela Webcam (rPPG)',
      description: 'Estime seus batimentos cardiacos em BPM com fotopletismografia por camera web localmente no navegador sem gravar video.',
      quickAnswer: 'Esta utilidade analiza microvariacoes de cor verde na pele por webcam com algoritmo rPPG diretamente na memoria do navegador para estimar seu pulso em BPM.',
      howTo: [
        { name: 'Escolha iluminacao natural estavel', text: 'Permaneça imovel em frente a camera web por 20 a 30 segundos.' },
        { name: 'Acompanhe o grafico BPM estabilizar', text: 'Use apenas para fins informativos e nunca para diagnostico clinico.' },
      ],
    },
    de: {
      name: 'Webcam Puls- & Herzfrequenz-Messer (rPPG)',
      description: 'Schatzen Sie Ihren Ruhepuls in BPM kontaktlos per Webcam-rPPG-Analyse lokal im Browser ohne Videoaufzeichnung.',
      quickAnswer: 'Dieses kontaktlose rPPG-Tool wertet kleinste Grunlicht-Absorptionen im Gesicht lokal per Webcam aus und schatzt den Puls in BPM vollstandig im Arbeitsspeicher.',
      howTo: [
        { name: 'Gleichmassige Beleuchtung ohne Flackern nutzen', text: 'Sitzen Sie 20 bis 30 Sekunden ruhig vor der Webcam.' },
        { name: 'Stabilisierte BPM-Kurve ablesen', text: 'Nur zur Orientierung gedacht und kein Ersatz fur medizinische Messgerate.' },
      ],
    },
    fr: {
      name: 'Frequence Cardiaque par Webcam (rPPG)',
      description: 'Estimez votre pouls en BPM sans contact par photoplethysmographie webcam localement dans votre navigateur sans envoi video.',
      quickAnswer: 'Cet outil de photoplethysmographie rPPG mesure localement les micro-variations lumineuses du visage via webcam pour estimer votre frequence cardiaque en BPM.',
      howTo: [
        { name: 'Privilegiez une lumiere douce et stable', text: 'Restez immobile face a la camera pendant 20 a 30 secondes.' },
        { name: 'Consultez l onde de pouls stabilisee', text: 'Resultat purement indicatif ne constituant pas un avis medical.' },
      ],
    },
    ja: {
      name: 'ウェブカメラ非接触心拍数(rPPG)チェッカー',
      description: 'Webカメラ越しに顔の微細な色変化をrPPG解析し、心拍数(BPM)の目安をブラウザ内でローカル推定します。映像は保存・送信されません。',
      quickAnswer: '非接触フォトプレチスモグラフィ(rPPG)によりカメラ映像の緑チャンネル変化をブラウザメモリ内で解析し、安静時脈拍数(BPM)の目安を表示するデモツールです。',
      howTo: [
        { name: '安定した明るい照明の下で静止', text: 'カメラに顔を正面から映し、20〜30秒ほど動かずに待機します。' },
        { name: '安定後のBPM数値を確認', text: '参考計測用であり医療診断機器ではありません。' },
      ],
    },
    ko: {
      name: '웹캠 비접촉 심박수 측정기 (rPPG)',
      description: '웹캠으로 얼굴 피부색의 미세한 변화를 비접촉 광혈류(rPPG) 분석해 분당 심박수(BPM) 추정치를 브라우저에서 로컬 계산합니다.',
      quickAnswer: '비접촉 원격 광혈류(rPPG) 신호를 웹캠에서 직접 분석해 심박수(BPM)를 추정하며, 모든 영상 프레임은 외부 업로드 없이 브라우저 메모리에서 즉시 폐기됩니다.',
      howTo: [
        { name: '고른 조명 아래에서 20~30초 정지', text: '카메라 앞에서 움직임을 최소화하며 얼굴이 프레임 중앙에 오게 합니다.' },
        { name: '안정화된 BPM 파형 확인', text: '참고용 측정 도구이며 의학적 진단 목적으로 사용하지 마세요.' },
      ],
    },
  },
  vibration_motor_test: {
    es: {
      name: 'Prueba de Motor de Vibracion Haptica',
      description: 'Comprueba el motor haptico lineal o rotativo de tu movil Android con pulsos continuos, SOS y patrones ritmicos desde el navegador.',
      quickAnswer: 'Esta prueba usa la Vibration API del navegador para activar pulsos hapticos cortos, continuos o en rafagas y verificar fallos del motor en Android.',
      howTo: [
        { name: 'Desactiva el modo No Molestar y ahorro', text: 'Abre esta pagina en Chrome o Firefox en Android (iOS Safari bloquea navigator.vibrate).' },
        { name: 'Prueba patrones continuo y pulsante', text: 'Escucha vibraciones irregulares o debiles para detectar motores sueltos.' },
      ],
    },
    pt: {
      name: 'Teste de Motor de Vibracao do Celular',
      description: 'Teste o motor de vibracao e resposta tatil do smartphone Android usando pulsos continuos, duplos e sequenciais no navegador.',
      quickAnswer: 'Este utilitario aciona a Vibration API do navegador para testar o motor haptico em modos continuo, pulsante e SOS diretamente em aparelhos Android compativeis.',
      howTo: [
        { name: 'Desative o Modo Economia e Nao Perturbe', text: 'Use Chrome no Android, pois o WebKit no iOS nao implementa navigator.vibrate.' },
        { name: 'Alterne entre pulso rapido e continuo', text: 'Verifique se ha ruidos metalicos ou perda de forca no atuador.' },
      ],
    },
    de: {
      name: 'Smartphone Vibrationsmotor Hardware-Test',
      description: 'Prufen Sie den Haptik-Motor Ihres Smartphones mit Dauer-, Puls- und SOS-Vibrationsmustern direkt im Browser uber die Vibration API.',
      quickAnswer: 'Dieses Diagnosetool steuert uber die W3C Vibration API gezielt Dauer- und Impulsvibrationen auf Android-Browsern an, um schwache oder lockere Aktoren aufzuspuren.',
      howTo: [
        { name: 'Energiesparmodus und Bitte-nicht-storen aus', text: 'Testen Sie in Chrome fur Android (Apple iOS blockiert die Web Vibration API).' },
        { name: 'Verschiedene Muster anklicken', text: 'Achten Sie auf sauberes Ausschwingen ohne Klappern.' },
      ],
    },
    fr: {
      name: 'Test Moteur de Vibration Smartphone',
      description: 'Verifiez le vibreur haptique de votre telephone Android avec des impulsions continues, rythmees ou SOS depuis votre navigateur.',
      quickAnswer: 'Cet utilitaire utilise l API Web Vibration pour executer des cycles continus ou saccades et controler la reactivite mecanique du vibreur sur Chrome Android.',
      howTo: [
        { name: 'Desactivez l economie d energie', text: 'Ouvrez dans Chrome sur Android (Safari iOS ne prend pas en charge navigator.vibrate).' },
        { name: 'Declenchez chaque motif de test', text: 'Ecoutez tout cliquetis anormal signe de moteur desserre.' },
      ],
    },
    ja: {
      name: 'スマホバイブレーション・振動モーターテスト',
      description: 'Web Vibration APIを使い連続振動・パルス・SOSパターンでAndroidスマホのバイブモーター動作をブラウザから即チェックできます。',
      quickAnswer: 'ブラウザ標準のVibration APIを用いてAndroid端末のハプティック・振動モーターへ連続やパルス信号を送り、異音や反応低下を確認できます。',
      howTo: [
        { name: '省電力モードとおやすみモードをオフ', text: 'Android版Chrome等で開いてください(iOS SafariはWeb Vibration非対応です)。' },
        { name: '各振動パターンをタップして確認', text: '引っかかりや金属的な異音がないか確認できます。' },
      ],
    },
    ko: {
      name: '스마트폰 진동 모터 및 햅틱 하드웨어 테스트',
      description: '브라우저 Vibration API로 연속 진동, 펄스, SOS 리듬을 발생시켜 안드로이드 폰의 햅틱 모터 상태를 즉시 점검하세요.',
      quickAnswer: '웹 Vibration API를 활용해 안드로이드 스마트폰 진동 모터에 연속·펄스·SOS 패턴을 전송하고 진동 세기 저하나 잡음을 점검하는 진단 도구입니다.',
      howTo: [
        { name: '방해 금지 및 절전 모드 해제', text: 'Android Chrome 등에서 실행하세요(iOS Safari는 진동 API를 차단합니다).' },
        { name: '연속 및 펄스 패턴 테스트 버튼 실행', text: '진동 강도와 불규칙한 떨림이 없는지 확인하세요.' },
      ],
    },
  },
  stroboscope_tachometer: {
    es: {
      name: 'Estroboscopio Online y Tacometro de RPM',
      description: 'Mide las RPM de ventiladores y motores opticamente usando destellos ajustables en Hz o RPM directamente en tu pantalla.',
      quickAnswer: 'Este estroboscopio digital genera pulsos luminosos regulables en Hz o RPM y ciclo de trabajo ajustable para congelar opticamente piezas giratorias y medir velocidad.',
      howTo: [
        { name: 'Ajusta frecuencia en Hz o RPM', text: 'Configura la tasa inicial y reduce el ciclo de trabajo para flashes mas nitidos.' },
        { name: 'Inicia modo pantalla completa con precaucion', text: 'Apunta a una aspa marcada hasta ver una sola imagen fija; evita uso si eres fotosensible.' },
      ],
    },
    pt: {
      name: 'Estroboscopio Online e Tacometro RPM',
      description: 'Meca rotacoes por minuto (RPM) de ventoinhas e motores opticamente com flashes calibrados em Hz ou RPM no navegador.',
      quickAnswer: 'Este estroboscopio gera pulsos visuais ajustaveis em RPM ou Hz e ciclo ativo regulavel para congelar oticamente rotores em movimento sem contato fisico.',
      howTo: [
        { name: 'Defina RPM ou Hz e ciclo de trabalho', text: 'Use telas de 120Hz+ quando possivel e reduza o ciclo ativo para maior nitidez.' },
        { name: 'Observe aviso de fotossensibilidade', text: 'Nao utilize em caso de epilepsia fotossensivel; ajuste ate a marca parecer parada.' },
      ],
    },
    de: {
      name: 'Online Stroboskop & Drehzahlmesser (RPM)',
      description: 'Messen Sie Lufter- und Motordrehzahlen (RPM/Hz) optisch mit einstellbarer Blitzfrequenz direkt auf Ihrem Bildschirm.',
      quickAnswer: 'Dieses Browser-Stroboskop erzeugt hochkontrastige Lichtimpulse in einstellbarer Hz-/RPM-Taktung, um markierte Rotoren optisch stillstehen zu lassen.',
      howTo: [
        { name: 'Hz/RPM und Duty-Cycle einstellen', text: 'Kleinere Duty-Cycle-Prozente liefern schafere Momentaufnahmen im abgedunkelten Raum.' },
        { name: 'Warnhinweis zu Blitzlicht beachten', text: 'Nicht bei Lichtempfindlichkeit anwenden; Frequenz anpassen bis nur eine Markierung steht.' },
      ],
    },
    fr: {
      name: 'Stroboscope en Ligne & Tachymetre RPM',
      description: 'Mesurez optiquement la vitesse en RPM ou Hz de ventilateurs et moteurs par eclairs ajustes depuis votre ecran.',
      quickAnswer: 'Ce stroboscope numerique module l ecran en frequence Hz ou RPM avec rapport cyclique reglable pour figer optiquement un rotor et en deduire la vitesse.',
      howTo: [
        { name: 'Choisissez RPM ou Hz et rapport cyclique', text: 'Un rapport cyclique bas entre 1% et 10% ameliore la nettete dans la penombre.' },
        { name: 'Respectez l avertissement photosensible', text: 'Ajustez la cadence jusqu a observer un repere immobile sur la pale.' },
      ],
    },
    ja: {
      name: 'オンラインストロボスコープ・非接触RPM回転計',
      description: '画面点滅のHz/RPMとデューティ比を調整し、ファンやモーターの回転数を光学的に静止させて測定できるブラウザツールです。',
      quickAnswer: 'HzおよびRPM単位で点滅周期とデューティ比を細かく設定でき、回転するファン羽根などのマークが静止して見える周期から回転速度を推定します。光過敏ご注意。',
      howTo: [
        { name: '単位(RPM/Hz)とデューティ比を設定', text: '暗い場所でデューティ比を下げると輪郭がくっきりします。' },
        { name: '光過敏注意を確認して開始', text: '点滅に弱い方は使用を避け、対象が1つに止まる周波数を探します。' },
      ],
    },
    ko: {
      name: '온라인 스트로보스코프 및 RPM 타코미터',
      description: '화면 점멸 주파수(Hz/RPM)와 듀티 사이클을 조절해 회전하는 팬이나 모터의 속도를 광학적으로 멈춰 보이게 하여 측정합니다.',
      quickAnswer: '초고속 점멸 펄스의 주파수(Hz/RPM)와 듀티 비율을 조절해 회전체의 표식이 정지해 보이는 지점을 찾아 회전 속도를 비접촉으로 추정합니다. 광과민 주의 필요.',
      howTo: [
        { name: 'Hz/RPM 단위 및 듀티 비율 설정', text: '어두운 환경에서 듀티 비율을 낮추면 회전 날개가 더 선명하게 보입니다.' },
        { name: '광과민성 경고 확인 후 실행', text: '번쩍임에 민감한 분은 사용을 피하시고, 날개가 1개로 멈추는 주파수를 맞추세요.' },
      ],
    },
  },
  visual_acuity_snellen: {
    es: {
      name: 'Tabla Optometrica Snellen Online',
      description: 'Realiza un test visual con tabla Snellen calibrada por tarjeta bancaria, letras Sloan y modo E giratoria localmente en tu pantalla.',
      quickAnswer: 'Este optotipo Snellen en linea calibra las letras exactas a 5 minutos de arco segun el ancho de tu pantalla y distancia de lectura para pruebas visuales orientativas.',
      howTo: [
        { name: 'Calibra el ancho con tarjeta ID-1 (85.60 mm)', text: 'Desliza hasta igualar la tarjeta real y elige distancia de 1.5m, 3.0m o 6.0m.' },
        { name: 'Registra lineas y consulta resumen', text: 'Pulsa cada fila legible o usa la comprobacion rapida; no sustituye a un optometrista.' },
      ],
    },
    pt: {
      name: 'Tabela de Snellen Online e Teste de Visao',
      description: 'Faca triagem visual com tabela Snellen calibrada por cartao bancario, letras Sloan e E de Snellen para distancias de 1,5m a 6m.',
      quickAnswer: 'Esta tabela Snellen calibra o tamanho fisico dos optotipos na tela em 5 minutos de arco usando um cartao padrao de 85,60 mm para triagem visual informativa.',
      howTo: [
        { name: 'Calibre a tela com um cartao padrao', text: 'Ajuste o controle ate o retangulo coincidir com 85,60 mm e defina a distancia.' },
        { name: 'Registre linhas para OD, OS e OU', text: 'Resultado meramente orientativo; consulte um oftalmologista para receita.' },
      ],
    },
    de: {
      name: 'Online Sehtest (Snellen-Sehtafel)',
      description: 'Kalibrierte Snellen-, Sloan- und Kinder-E-Sehtafel fur den Bildschirm zur groben Orientierung der Sehscharfe auf 1,5m, 3m oder 6m.',
      quickAnswer: 'Diese digitale Snellen-Sehtafel berechnet Optotypen nach dem 5-Bogenminuten-Standard uber Kreditkarten-Breitenkalibrierung und Leseabstand rein lokal im Browser.',
      howTo: [
        { name: 'Bildschirm mit ID-1-Karte (85,60 mm) eichen', text: 'Schieberegler abgleichen und Prufdistanz wahlen.' },
        { name: 'Lesbare Zeilen protokollieren', text: 'Nur zur Orientierung gedacht; ersetzt keinen Augenarzt oder Optiker.' },
      ],
    },
    fr: {
      name: 'Test d Acuite Visuelle Snellen en Ligne',
      description: 'Echelle Snellen, Sloan et E de Snellen calibree par carte bancaire pour evaluer l acuite visuelle a titre indicatif dans votre navigateur.',
      quickAnswer: 'Ce tableau optometrique Snellen ajuste la hauteur exacte des lettres a 5 minutes d arc apres calibrage par carte bancaire et distance d observation dans le navigateur.',
      howTo: [
        { name: 'Etalonner avec une carte 85,60 mm', text: 'Reglez la largeur puis selectionnez la distance 1.5m, 3m ou 6m.' },
        { name: 'Noter la plus petite ligne lue', text: 'A titre informatif uniquement; consultez un ophtalmologue.' },
      ],
    },
    ja: {
      name: 'オンライン視力検査チャート (スネレン視力表)',
      description: '標準カード幅キャリブレーションで正確な5分角スネレン指標・Sloan指標を表示し、画面距離別に視力を簡易確認できます。',
      quickAnswer: 'クレジットカード幅(85.60mm)によるPPI補正と視聴距離設定から正しい視角サイズの文字を生成する簡易チェック用オンライン視力表です。医療診断ではありません。',
      howTo: [
        { name: 'カード幅を画面に合わせて補正', text: 'スライダーで実際のカード幅に揃え、視聴距離(1.5m/3m/6m)を設定します。' },
        { name: '読めた行を記録して確認', text: 'あくまで簡易確認用ですので、眼鏡処方等は眼科を受診してください。' },
      ],
    },
    ko: {
      name: '온라인 시력 검사표 (스넬렌 시력 차트)',
      description: '신용카드 폭 보정으로 정확한 크기의 스넬렌/슬론 시표를 출력해 거리별 시력 상태를 브라우저에서 간편하게 확인하세요.',
      quickAnswer: '85.60mm 표준 카드 크기로 화면 PPI를 보정하고 5각분 규칙에 맞춰 시표 글자 크기를 계산하는 웹 기반 참고용 시력 차트입니다.',
      howTo: [
        { name: '카드로 화면 가로 크기 보정', text: '슬라이더를 실제 카드 폭에 맞춘 뒤 검사 거리(1.5m/3m/6m)를 고르세요.' },
        { name: '보이는 줄 기록 및 참고', text: '정확한 안경 처방이나 진단은 반드시 안과·안경원을 방문하세요.' },
      ],
    },
  },
  spatial_audio_seal_tester: {
    es: {
      name: 'Prueba de Sellado Acustico para Auriculares',
      description: 'Comprueba la coherencia izquierda/derecha en subgraves de 250 Hz, 100 Hz y 40 Hz para detectar fugas de almohadillas en auriculares in-ear.',
      quickAnswer: 'Esta prueba acustica emite tonos puros de 250 Hz, 100 Hz y 40 Hz con control de retardo binaural para detectar desequilibrios y fugas de graves en auriculares.',
      howTo: [
        { name: 'Inserta ambos auriculares firmemente', text: 'Pulsa Begin Test Protocol y centra el control deslizante en las tres etapas de frecuencia.' },
        { name: 'Compara el desvío en 100 Hz y 40 Hz', text: 'Una desviacion fuerte indica mala estanqueidad de la almohadilla.' },
      ],
    },
    pt: {
      name: 'Teste de Vedacao e Subgrave de Fones IEM',
      description: 'Avalie a vedacao das ponteiras e equilibrio entre canais esquerdo/direito em 250 Hz, 100 Hz e 40 Hz no navegador.',
      quickAnswer: 'Este testador reproduz tons senoidais em 250 Hz, 100 Hz e 40 Hz com ajuste de atraso interaural para identificar vazamentos de graves e falhas de encaixe em fones.',
      howTo: [
        { name: 'Encaixe bem os fones intra-auriculares', text: 'Inicie o protocolo e centralize o som nas tres faixas de baixa frequencia.' },
        { name: 'Leia o diagnostico de vedacao', text: 'Desvios em 40 Hz mostram qual lado precisa de ponteira maior.' },
      ],
    },
    de: {
      name: 'In-Ear Dichtsitz & Sub-Bass Balance Test',
      description: 'Testen Sie die Passform von Ohrhorern bei 250 Hz, 100 Hz und 40 Hz uber interaurale Balance direkt uber Web Audio im Browser.',
      quickAnswer: 'Dieser Audio-Test pruft mit 250-Hz-, 100-Hz- und 40-Hz-Sinustonen und ITD-Schieberegler, ob linke und rechte Ohrpassstucke gleichmassig abdichten.',
      howTo: [
        { name: 'Kopfhorer fest einsetzen und starten', text: 'Verschieben Sie den Regler in jeder Phase bis der Ton exakt mittig klingt.' },
        { name: 'Abweichungsprotokoll prufen', text: 'Grosse Drift bei 40 Hz deutet auf Bassverlust durch undichten Sitz hin.' },
      ],
    },
    fr: {
      name: 'Test d Isolation et Etanchite Ecouteurs IEM',
      description: 'Detectez les fuites de basses sur vos ecouteurs intra-auriculaires avec des tonalites de 250 Hz, 100 Hz et 40 Hz en ligne.',
      quickAnswer: 'Ce diagnostic audio genere trois frequences basses (250 Hz, 100 Hz, 40 Hz) avec decalage interaural reglable pour verifier la symetrie d etancheite de vos embouts.',
      howTo: [
        { name: 'Inserez fermement chaque ecouteur', text: 'Ajustez le curseur pour centrer le son sur les trois etapes puis validez.' },
        { name: 'Consultez la derive en sub-basses', text: 'Un ecart important a 40 Hz revele un embout mal ajuste.' },
      ],
    },
    ja: {
      name: 'イヤホン密着度・低音リーク診断テスト',
      description: '250Hz・100Hz・40Hzの低音サイン波と左右バランス調整で、カナル型イヤホンのイヤーピース密閉度や片耳の音漏れをチェックします。',
      quickAnswer: 'Web Audio APIによる250Hz・100Hz・40Hzの低域テストトーンを用い、各段階で音が頭の中心に定位するよう調整することで密閉性の左右差を診断できます。',
      howTo: [
        { name: '左右のイヤホンをしっかり装着', text: 'Begin Test Protocolを押し、3段階の低音が中央に聞こえる位置で確定します。' },
        { name: '40Hzのズレ量を確認', text: '片側の低音漏れがあると調整値の差が大きくなります。' },
      ],
    },
    ko: {
      name: '이어폰 차음성 및 저음 누수 밸런스 테스트',
      description: '250Hz, 100Hz, 40Hz 순음과 좌우 위상·밸런스 슬라이더로 인이어 이어폰 팁 밀착도와 저음 누수 여부를 브라우저에서 점검합니다.',
      quickAnswer: '250Hz, 100Hz, 40Hz 저역 톤을 재생하며 양이 시간차(ITD) 밸런스를 중앙에 맞추는 3단계 테스트를 통해 좌우 이어팁 밀폐 편차를 진단합니다.',
      howTo: [
        { name: '양쪽 이어폰을 밀착 착용 후 시작', text: '각 주파수 단계에서 소리가 머리 정중앙에 오도록 슬라이더를 맞추세요.' },
        { name: '40Hz 편차 로그 확인', text: '편차가 크다면 한쪽 이어팁 크기 교체가 필요할 수 있습니다.' },
      ],
    },
  },
  gpu_thermal_throttling_test: {
    es: {
      name: 'Prueba de Estres GPU y Estrangulamiento Termico',
      description: 'Mide caidas de FPS por calentamiento mediante carga WebGL progresiva en el navegador para detectar estrangulamiento termico en portatiles y PC.',
      quickAnswer: 'Esta prueba de estres WebGL carga los shaders progresivamente mientras registra FPS y estabilidad temporal del frame para identificar estrangulamiento termico en tu equipo.',
      howTo: [
        { name: 'Conecta el cargador y cierra pestanas pesadas', text: 'Pulsa Start Stress Test despues de activar aceleracion de hardware.' },
        { name: 'Vigila los FPS tras 3-5 minutos', text: 'Una caida sostenida de rendimiento indica limitacion termica por refrigeracion.' },
      ],
    },
    pt: {
      name: 'Teste de Estresse GPU e Thermal Throttling',
      description: 'Detecte queda de desempenho termico na placa de video executando shaders WebGL progressivos no navegador com monitor de FPS.',
      quickAnswer: 'Este benchmark WebGL estressa a GPU diretamente no navegador e acompanha quadros por segundo ao longo do tempo para expor reducao de clock por calor.',
      howTo: [
        { name: 'Ligue o notebook na tomada', text: 'Inicie o teste e mantenha a janela em foco por alguns minutos.' },
        { name: 'Compare FPS iniciais vs estabilizados', text: 'Quedas bruscas apontam ventiladores empoeirados ou pasta termica seca.' },
      ],
    },
    de: {
      name: 'Browser GPU Stresstest & Throttling Monitor',
      description: 'Erkennen Sie hitzebedingtes GPU Thermal Throttling mit stufenweiser WebGL-Last und Live-Frame-Time-Analyse direkt im Browser.',
      quickAnswer: 'Dieser WebGL-Stresstest belastet Grafikkerne stufenweise im Browser und misst FPS-Stabilitat uber Zeit, um thermische Drosselung ohne Software-Installation zu erkennen.',
      howTo: [
        { name: 'Netzteil anschliessen und Hintergrundtabs schliessen', text: 'Starten Sie die WebGL-Last erst bei aktiviertem Browser-Hardware-Rendering.' },
        { name: 'FPS-Verlauf nach einigen Minuten prufen', text: 'Sinkende Bildraten bei gleicher Last deuten auf Temperaturdrosselung hin.' },
      ],
    },
    fr: {
      name: 'Test de Stress GPU & Limitation Thermique',
      description: 'Detectez la chute de frequence thermique de votre carte graphique grace a une charge WebGL progressive et au suivi FPS en direct.',
      quickAnswer: 'Ce banc d essai WebGL applique une charge shader graduelle dans le navigateur pour relever les baisses de FPS liees a la surchauffe du processeur graphique.',
      howTo: [
        { name: 'Branchez l alimentation secteur', text: 'Lancez le test avec la fenetre visible au premier plan.' },
        { name: 'Comparez les FPS sur la duree', text: 'Une baisse graduelle apres echauffement signale un etranglement thermique.' },
      ],
    },
    ja: {
      name: 'ブラウザGPU負荷・サーマルスロットリング測定',
      description: 'WebGLシェーダー負荷とリアルタイムFPS計測により、ノートPCやデスクトップのGPU温度上昇によるクロック低下を検証します。',
      quickAnswer: 'ブラウザ上で段階的なWebGL描画負荷をかけてフレームレート推移を観測し、冷却不足によるサーマルスロットリング発生の有無をアプリ不要で把握できます。',
      howTo: [
        { name: 'AC電源を接続し他タブを閉じる', text: '負荷レベルを選んでテストを開始します。' },
        { name: '数分後のFPS低下を確認', text: '初期より大きくフレームレートが落ちる場合は熱ダレの可能性があります。' },
      ],
    },
    ko: {
      name: '브라우저 GPU 스트레스 및 발열 스로틀링 테스트',
      description: '별도 설치 없이 WebGL 셰이더 부하와 실시간 FPS 추이를 측정해 노트북·PC GPU의 열적 스로틀링 발생 여부를 확인하세요.',
      quickAnswer: '브라우저 내 WebGL 연산 부하를 가하면서 시간에 따른 프레임 유지율을 모니터링해 과열로 인한 GPU 클럭 저하(스로틀링)를 점검하는 진단 도구입니다.',
      howTo: [
        { name: '전원 어댑터 연결 및 무거운 탭 정리', text: '테스트를 시작하고 수 분간 프레임 추이를 지켜보세요.' },
        { name: '초기 대비 FPS 하락폭 점검', text: '시간이 지나며 프레임이 급락하면 쿨링 점검이 필요할 수 있습니다.' },
      ],
    },
  },
  oled_burn_in_fixer: {
    es: {
      name: 'Reparador de Retencion de Imagen OLED',
      description: 'Ciclos seguros de barrido RGB e inversion en pantalla completa para suavizar retencion temporal de imagen en pantallas OLED y AMOLED.',
      quickAnswer: 'Esta utilidad muestra barridos cromáticos RGB y campos alternos a pantalla completa para ejercitar subpixeles fatigados cuando existe retencion temporal en paneles OLED.',
      howTo: [
        { name: 'Comprueba primero si es retencion temporal', text: 'Activa pantalla completa solo brevemente si observas fantasmas recientes de un logo.' },
        { name: 'No sustituyas el Pixel Refresh del fabricante', text: 'Utiliza la compensacion integrada de tu televisor o monitor como solucion principal.' },
      ],
    },
    pt: {
      name: 'Ciclo de Limpeza de Retencao OLED',
      description: 'Execute sequencias de varredura RGB em tela cheia para atenuar retencao temporaria de imagem em telas OLED, QD-OLED e AMOLED.',
      quickAnswer: 'Esta ferramenta reproduz padroes RGB dinamicos em tela cheia no navegador para uniformizar desgaste momentaneo de subpixels em retencao temporaria OLED.',
      howTo: [
        { name: 'Diferencie retencao temporaria de burn-in fixo', text: 'Ative tela cheia por intervalos curtos sob brilho moderado.' },
        { name: 'Priorize o Pixel Refresh da propria TV', text: 'Nao abuse de ciclos longos sem necessidade para preservar os diodos.' },
      ],
    },
    de: {
      name: 'OLED Nachbild-Auffrischung & Sweep Tool',
      description: 'Vollbild-Farbsweeps und RGB-Wechselmuster gegen vorubergehendes Nachleuchten (Image Retention) auf OLED-, QD-OLED- und AMOLED-Displays.',
      quickAnswer: 'Dieses Werkzeug wechselt dynamische Vollfarbmuster im Vollbild, um kurzzeitige Geisterbilder auf OLED-Panels zu testen; dauerhaftes Burn-in erfordert Hersteller-Pixel-Refresh.',
      howTo: [
        { name: 'Kurzzeitig im Vollbild (F11) starten', text: 'Nur bei temporarem Nachleuchten und moderater Helligkeit anwenden.' },
        { name: 'TV/Monitor-Eigenprogramm vorziehen', text: 'Verwenden Sie stets zuerst die eingebaute Panel-Wartung Ihres Herstellers.' },
      ],
    },
    fr: {
      name: 'Rafraichisseur de Retention d Image OLED',
      description: 'Balayages RGB plein ecran dans votre navigateur pour attenuer la retention temporaire d image sur ecran OLED et AMOLED.',
      quickAnswer: 'Cet outil alterne des balayages RGB plein ecran pour stimuler uniformement les sous-pixels en cas de marquage temporaire; un burn-in permanent reste irreversible.',
      howTo: [
        { name: 'Lancez en mode plein ecran brievement', text: 'A utiliser en cas de ghosting recent sans luminosite excessive.' },
        { name: 'Executez d abord le cycle integre au televiseur', text: 'Preferez les fonctions de compensation d usine du constructeur.' },
      ],
    },
    ja: {
      name: 'OLED一時残像リフレッシュ・RGBスイープツール',
      description: 'OLED・AMOLEDディスプレイの一時的な画像残像(リテンション)に対し、全画面RGBスイープパターンをブラウザで再生します。',
      quickAnswer: '一時的なロゴ残像等に対し、全画面のRGBカラー遷移とパターン切替を行うブラウザ診断ツールです。物理的な恒久焼き付きは修復できないためメーカー機能と併用ください。',
      howTo: [
        { name: 'まず焼き付きか一時残像か確認', text: '短時間のみ全画面表示で動作確認を行います。' },
        { name: 'テレビ・モニター標準の画素リフレッシュを優先', text: '過度な連続実行は避けて機器内蔵のメンテナンス機能をご使用ください。' },
      ],
    },
    ko: {
      name: 'OLED 일시 잔상 완화 RGB 스윕 도구',
      description: 'OLED 및 AMOLED 화면의 일시적 잔상(이미지 리텐션)을 완화하는 전체 화면 RGB 컬러 순환 패턴을 브라우저에서 실행하세요.',
      quickAnswer: '일시적인 로고 잔상이 보일 때 전체 화면 RGB 전환 패턴을 재생해 서브픽셀 구동을 돕는 도구입니다. 영구 번인 복구는 불가능하므로 제조사 픽셀 리프레시를 우선하세요.',
      howTo: [
        { name: '영구 번인이 아닌 일시 잔상 여부 확인', text: '전체 화면으로 전환해 짧은 시간만 테스트하세요.' },
        { name: '디스플레이 내장 픽셀 리프레시 우선 실행', text: '과도한 연속 사용을 피하고 패널 기본 보정 기능을 먼저 활용하세요.' },
      ],
    },
  },
  oled_burnin_protector: {
    es: {
      name: 'Prueba de Uniformidad y Burn-In OLED',
      description: 'Inspecciona pantallas OLED, QD-OLED y AMOLED con grises oscuros del 5%-50% y colores puros en pantalla completa.',
      quickAnswer: 'Esta prueba de uniformidad OLED muestra campos de color puros y diapositivas grises del 5% al 50% en pantalla completa para detectar quemados y banding vertical.',
      howTo: [
        { name: 'Limpia la pantalla y atenua la sala', text: 'Activa pantalla completa F11 para revisar barras de estado y bordes.' },
        { name: 'Alterna rojo, magenta y gris 5%-20%', text: 'El rojo y magenta revelan desgaste azul/rojo y el gris oscuro expone banding.' },
      ],
    },
    pt: {
      name: 'Teste de Uniformidade e Burn-In OLED',
      description: 'Inspecione telas OLED, QD-OLED e AMOLED contra burn-in, retencao e banding em cinza 5% a 50% em tela cheia.',
      quickAnswer: 'Este diagnostico OLED exibe cores primarias puras e slides de cinza 5% a 50% em tela cheia para localizar pixels cansados, manchas e banding vertical.',
      howTo: [
        { name: 'Escureca a sala e abra em tela cheia', text: 'Verifique bordas onde ficam barras de ferramentas ou placares de TV.' },
        { name: 'Analise vermelho, amarelo e cinza 5%', text: 'Tons quentes destacam desgaste de subpixels e cinza escuro mostra banding.' },
      ],
    },
    de: {
      name: 'OLED Gleichmassigkeits- & Burn-In-Test',
      description: 'Prufen Sie OLED-, QD-OLED- und AMOLED-Displays auf Einbrennen, Vertikal-Banding und Farbverschiebung mit 5%-50% Grau- und Vollfarben.',
      quickAnswer: 'Dieses Vollbild-Prüfwerkzeug stellt reine Primarfarben sowie 5% bis 50% Dunkelgrau-Folien bereit, um dauerhaftes Burn-in und vertikales Banding sichtbar zu machen.',
      howTo: [
        { name: 'Raum abdunkeln und Vollbild (F11) starten', text: 'Prufen Sie gezielt Bildschirmrander, Taskleisten und TV-Ticker-Bereiche.' },
        { name: 'Rot, Gelb und 5%-10% Grau prufen', text: 'Dunkle Graustufen decken Banding und Near-Black-Ungleichmassigkeit sofort auf.' },
      ],
    },
    fr: {
      name: 'Test d Uniformite et Burn-In Ecran OLED',
      description: 'Inspectez les dalles OLED, QD-OLED et AMOLED avec fonds de gris 5%-50% et couleurs pures plein ecran pour deceler tout marquage.',
      quickAnswer: 'Ce test d uniformite OLED affiche des aplats rouge, vert, bleu, magenta et gris sombre 5%-50% en plein ecran afin d identifier un burn-in ou banding vertical.',
      howTo: [
        { name: 'Reduisez la lumiere ambiante et passez en plein ecran', text: 'Controlez les zones de barres des taches et bandeaux fixes.' },
        { name: 'Alternez rouge vif et gris fonce 5%-20%', text: 'Le gris sombre met en evidence le banding pres du noir.' },
      ],
    },
    ja: {
      name: 'OLED画面均一性・焼き付き(バーンイン)テスト',
      description: '純色RGBおよび5%〜50%ダークグレーの全画面パターンでOLED/QD-OLED/AMOLEDの焼き付きや縦縞バンディングを検査します。',
      quickAnswer: '赤・緑・青・マゼンタ等の単色や5%〜50%の暗部グレーパターンを全画面表示し、有機ELパネルのサブピクセル劣化(焼き付き)や色ムラ・バンディングを目視確認できます。',
      howTo: [
        { name: '部屋を暗くしてF11全画面表示', text: 'タスクバーや放送ロゴ付近の劣化を端まで確認します。' },
        { name: '赤系単色と5%〜20%グレーを切り替え', text: '暗部グレーで縦線バンディング、赤・マゼンタで焼き付きが見やすくなります。' },
      ],
    },
    ko: {
      name: 'OLED 화면 균일도 및 번인 테스트',
      description: '전체 화면 순색 RGB와 5%~50% 다크 그레이 패턴으로 OLED, QD-OLED, AMOLED 패널의 번인과 밴딩 현상을 즉시 검사하세요.',
      quickAnswer: '순색 컬러 필드와 5%~50% 저계조 그레이 슬라이드를 전체 화면으로 띄워 OLED 패널의 영구 번인, 일시 잔상, 세로 줄무늬 밴딩 여부를 정밀 점검합니다.',
      howTo: [
        { name: '실내 조명을 낮추고 전체 화면 실행', text: '작업 표시줄이나 상단 상태 바가 있던 모서리를 집중 확인하세요.' },
        { name: '빨강·마젠타 및 5%~20% 회색 비교', text: '어두운 회색에서는 밴딩이, 순색에서는 서브픽셀 번인이 잘 보입니다.' },
      ],
    },
  },
  flicker_fusion_threshold: {
    es: {
      name: 'Prueba de Umbral Critico de Parpadeo (CFF)',
      description: 'Mide en hercios la frecuencia en la que el ojo percibe luz intermitente como continua mediante escalera adaptativa en el navegador.',
      quickAnswer: 'Este test mide tu Frecuencia Critica de Fusion de Parpadeo (CFF) ajustando pulsos desde 45 Hz segun tus respuestas para evaluar fatiga visual y resolucion temporal.',
      howTo: [
        { name: 'Pulsa Start Test y mira el disco central', text: 'Responde I See Flicker o Looks Steady en cada intento.' },
        { name: 'Completa los 6 pasos adaptativos', text: 'Al finalizar veras tu umbral CFF promedio en hercios.' },
      ],
    },
    pt: {
      name: 'Teste de Limiar Critico de Cintilacao (CFF)',
      description: 'Descubra em hertz sua frequencia de fusao visual de cintilacao usando escada adaptativa de 6 tentativas no navegador.',
      quickAnswer: 'Este teste avalia o Limiar Critico de Fusao (CFF) alterando a frequencia de cintilacao conforme suas respostas para estimar resolucao temporal visual e fadiga.',
      howTo: [
        { name: 'Clique em Start Test e foque no circulo', text: 'Informe se enxerga cintilacao ou luz continua.' },
        { name: 'Complete as 6 etapas para ler o CFF medio', text: 'Use monitores de 60Hz a 240Hz para observacoes consistentes.' },
      ],
    },
    de: {
      name: 'Kritische Flimmerfusionsfrequenz (CFF) Test',
      description: 'Bestimmen Sie Ihre visuelle Flimmerfusionsfrequenz in Hz mittels adaptiver 6-Schritte-Messung direkt im Browser.',
      quickAnswer: 'Dieser Test ermittelt Ihre Kritische Flimmerverschmelzungsfrequenz (CFF) durch ein adaptives Treppenverfahren ab 45 Hz zur Bewertung der zeitlichen Sehauflosung.',
      howTo: [
        { name: 'Start Test klicken und Ziel fixieren', text: 'Wahlen Sie bei jedem Versuch zwischen Flimmern sichtbar oder Ruhig.' },
        { name: 'Alle 6 Durchgange abschliessen', text: 'Am Ende wird Ihr durchschnittlicher CFF-Wert in Hz angezeigt.' },
      ],
    },
    fr: {
      name: 'Test Seuil Critique de Fusion (CFF)',
      description: 'Mesurez en hertz la frequence a laquelle le scintillement visuel parait continu via un protocole adaptatif en 6 etapes dans votre navigateur.',
      quickAnswer: 'Ce test determine votre Frequence Critique de Fusion (CFF) en ajustant la cadence du stimulus selon vos reponses pour observer votre fatigue visuelle.',
      howTo: [
        { name: 'Lancez Start Test et fixez la cible', text: 'Indiquez a chaque essai si vous voyez un clignotement ou une lumiere stable.' },
        { name: 'Consultez votre CFF moyen final', text: 'Plus la frequence est elevee, plus votre perception temporelle est rapide.' },
      ],
    },
    ja: {
      name: '臨界融合周波数(CFF)視覚テスト',
      description: '光が点滅から連続光に見え始める臨界融合周波数(Hz)を、適応型ステアケース法6試行でブラウザ上から簡易計測できます。',
      quickAnswer: '適応型ステップ法で点滅周波数を増減させ、ちらつきが消えて一定光に見える臨界融合周波数(CFF)を計測して視覚疲労や時間分解能の目安を確認します。',
      howTo: [
        { name: 'Start Testを押して中央の円を注視', text: 'ちらつくか連続に見えるかを各試行で回答します。' },
        { name: '6回の試行完了後に平均CFFを表示', text: '環境光やモニターのリフレッシュレートも結果に影響します。' },
      ],
    },
    ko: {
      name: '임계 깜빡임 융합 주파수(CFF) 눈 테스트',
      description: '깜빡이는 빛이 연속광으로 보이기 시작하는 임계 융합 주파수(CFF, Hz)를 6단계 적응형 계단법으로 측정해 눈의 피로도를 확인하세요.',
      quickAnswer: '사용자의 응답에 따라 자극 주파수를 조절하는 6회 적응형 계단 테스트를 통해 깜빡임이 사라지는 임계 주파수(CFF)를 측정하고 시각 피로도를 참고할 수 있습니다.',
      howTo: [
        { name: 'Start Test 클릭 후 중앙 원 응시', text: '각 단계에서 깜빡임이 보이는지, 켜진 상태로 보이는지 선택하세요.' },
        { name: '6회 완료 후 평균 CFF(Hz) 확인', text: '모니터 주사율과 주변 조명이 결과에 영향을 줄 수 있습니다.' },
      ],
    },
  },
  mandi_chest_lucky_picker: {
    es: {
      name: 'Ruleta Aleatoria de Nombres y Sorteos',
      description: 'Elige ganadores al azar con ruleta giratoria, cajas sorpresa, proteccion contra repetidos e importacion masiva en tu navegador.',
      quickAnswer: 'Esta ruleta aleatoria realiza sorteos justos localmente sin servidor: agrega nombres manuales o en lote, activa proteccion contra repetidos y divide cuentas grupales opcionalmente.',
      howTo: [
        { name: 'Agrega nombres manualmente o en lote', text: 'Pulsa Spin Wheel Now o cambia al modo Mystery Grid.' },
        { name: 'Activa Pay Bill si repartis una cuenta', text: 'Calcula propina rapida del 10%, 15% o 20% al instante.' },
      ],
    },
    pt: {
      name: 'Roleta de Nomes Aleatoria e Sorteio Justo',
      description: 'Faca sorteios imparciais com roleta animada, caixas misteriosas, bloqueio de repetidos e divisor de conta no navegador.',
      quickAnswer: 'Este sorteador de nomes funciona localmente no navegador com roleta ou grade surpresa, guardiao anti-repeticao para evitar ganhadores seguidos e calculadora opcional de conta.',
      howTo: [
        { name: 'Insira participantes manualmente ou em massa', text: 'Clique em Spin Wheel Now ou escolha o modo Mystery Grid.' },
        { name: 'Ative Fairness Guard contra repeticoes', text: 'Opcionalmente mude para Pay Bill para dividir despesas e gorjeta.' },
      ],
    },
    de: {
      name: 'Zufalls-Glucksrad & Faires Namenslos',
      description: 'Ziehen Sie faire Gewinner per animiertem Glucksrad oder Auswahlkacheln mit Wiederholungsschutz und optionalem Rechnungsrechner.',
      quickAnswer: 'Dieser Zufalls-Namenswahler fuhrt Ziehungsspiele im Browser ohne Datenupload aus, verhindert direkte Doppelsiege per Fairness Guard und bietet eine optionale Trinkgeldteilung.',
      howTo: [
        { name: 'Teilnehmer einzeln oder per Liste hinzufugen', text: 'Drehen Sie das Rad mit Spin Wheel Now oder testen Sie Mystery Grid.' },
        { name: 'Fairness Guard fur faire Runden nutzen', text: 'Im Modus Pay Bill lassen sich Gruppenbetrage plus Trinkgeld berechnen.' },
      ],
    },
    fr: {
      name: 'Roue Aleatoire des Noms & Tirage au Sort',
      description: 'Organisez des tirages au sort equitables avec roue animee, boites mysteres, protection anti-repetition et calculateur d addition.',
      quickAnswer: 'Cette roue aleatoire s execute localement dans le navigateur pour tirer des noms au sort avec filtre anti-doublon immediat, import de liste et calcul de pourboire.',
      howTo: [
        { name: 'Ajoutez les prenoms ou collez une liste', text: 'Cliquez sur Spin Wheel Now pour lancer le tirage aleatoire.' },
        { name: 'Utilisez Fairness Guard ou Pay Bill', text: 'Verifiez les gagnants recents directement sous l interface.' },
      ],
    },
    ja: {
      name: 'ランダム抽選ルーレット・公正メンバー選び',
      description: 'リスト一括追加・連続当選防止ガード・お会計割り勘計算にも対応したブラウザ完結の抽選ホイール＆ミステリーボックスツールです。',
      quickAnswer: 'Webページ上で完結する公平なランダム抽選ルーレットです。参加者のカンマ・改行一括登録や連続当選ブロック(Fairness Guard)、飲食代の割り勘電卓も利用できます。',
      howTo: [
        { name: '参加者を追加してSpin Wheel Nowを実行', text: '一括インポートやMystery Gridモードへの切り替えも可能です。' },
        { name: '連続当選ガードや割り勘を活用', text: '履歴ログで直近の当選者をすぐ確認できます。' },
      ],
    },
    ko: {
      name: '랜덤 이름 뽑기 및 공정 경품 룰렛 휠',
      description: '일괄 명단 입력, 연속 당첨 방지 가드, 회식비 정산 계산까지 지원하는 브라우저 기반 랜덤 룰렛 및 복불복 선택기입니다.',
      quickAnswer: '서버 전송 없이 브라우저에서 공정한 무작위 추첨 휠과 미스터리 박스를 실행하세요. 대량 명단 붙여넣기, 연속 당첨 방지 옵션, 간단한 더치페이 팁 계산기를 지원합니다.',
      howTo: [
        { name: '참가자 추가 또는 일괄 가져오기 사용', text: 'Spin Wheel Now를 누르거나 Mystery Grid 모드로 전환하세요.' },
        { name: 'Fairness Guard 및 정산 모드 활용', text: '최근 당첨 기록에서 선정 이력을 바로 볼 수 있습니다.' },
      ],
    },
  },
  touchpad_gesture_heatmap: {
    es: {
      name: 'Prueba de Zona Muerta y Mapa del Touchpad',
      description: 'Visualiza coordenadas tactiles, tasa de sondeo en Hz y zonas muertas de trackpads y pantallas mediante la Pointer Events API.',
      quickAnswer: 'Esta utilidad usa la Pointer Events API para trazar en tiempo real trazos de varios dedos, tasa de reporte en Hz y posibles zonas muertas en paneles tactiles.',
      howTo: [
        { name: 'Desliza uno o varios dedos por todo el cuadro', text: 'Observa si alguna esquina o franja deja de dibujar trazos o caer en Hz.' },
        { name: 'Usa Run Calibration Sweep para verificar el lienzo', text: 'Limpia la superficie cuando termines con Clear Surface.' },
      ],
    },
    pt: {
      name: 'Teste de Zona Morta e Mapa de Toque do Touchpad',
      description: 'Verifique pontos mortos, taxa de resposta em Hz e suporte multitoque de touchpads e telas no navegador via Pointer Events API.',
      quickAnswer: 'Este testador usa a Pointer Events API para mapear coordenadas em tempo real, pressao relativa e taxa de atualizacao em Hz sobre toda a area do touchpad ou touchscreen.',
      howTo: [
        { name: 'Deslize os dedos de ponta a ponta no quadro', text: 'Confirme se os tracos acompanham sem falhas perto das bordas.' },
        { name: 'Confira a leitura de Hz e contagem de pontos', text: 'Clique em Clear Surface para reiniciar o mapa.' },
      ],
    },
    de: {
      name: 'Touchpad Tote-Zonen & Gesten-Heatmap Test',
      description: 'Erkennen Sie unempfindliche Bereiche, Multi-Touch-Punkte und Polling-Raten in Hz Ihres Trackpads uber die Pointer Events API.',
      quickAnswer: 'Dieses Diagnosetool nutzt die W3C Pointer Events API zur Visualisierung von Touch-Bahnen, aktiven Fingern und Ereignisrate in Hz auf Trackpads und Touchscreens.',
      howTo: [
        { name: 'Mit mehreren Fingern uber das Testfeld wischen', text: 'Prüfen Sie ob Ecken und Rander durchgehende Linien zeichnen.' },
        { name: 'Kalibrierungslauf per Knopfdruck testen', text: 'Setzen Sie die Flache jederzeit mit Clear Surface zuruck.' },
      ],
    },
    fr: {
      name: 'Test de Zone Morte & Carte Thermique Pave Tactile',
      description: 'Tracez les points multi-touch, la frequence d echantillonnage en Hz et reperez les zones mortes de votre trackpad dans le navigateur.',
      quickAnswer: 'Cet outil exploite la Pointer Events API pour dessiner les trajectoires tactiles en direct, compter les doigts actifs et mesurer la frequence d evenements en Hz.',
      howTo: [
        { name: 'Faites glisser un ou plusieurs doigts partout', text: 'Verifiez qu aucune bande ne saute ou ne s interrompe pres des bords.' },
        { name: 'Surveillez les coordonnees et le taux en Hz', text: 'Cliquez sur Clear Surface pour effacer et recommencer.' },
      ],
    },
    ja: {
      name: 'タッチパッド死角(デッドゾーン)・ジェスチャー検査',
      description: 'Pointer Events APIを使いトラックパッドやタッチ画面の多点認識、反応レート(Hz)、無反応エリアをリアルタイム描画で確認できます。',
      quickAnswer: 'Pointer Events APIによりタッチやポインタ軌跡・同時認識指本数・イベントレート(Hz)をリアルタイム描画し、トラックパッド端や特定列の反応不良を確認します。',
      howTo: [
        { name: 'テスト枠内を指で隅々までなぞる', text: '途切れや反応しない帯域がないか線で確認できます。' },
        { name: 'Sweepテストやリセットボタンを活用', text: 'Clear Surfaceで描画を消去して再テスト可能です。' },
      ],
    },
    ko: {
      name: '터치패드 데드존 및 멀티터치 제스처 히트맵',
      description: 'Pointer Events API로 트랙패드와 터치스크린의 터치 좌표, 폴링 레이트(Hz), 무반응 영역을 브라우저에서 바로 확인하세요.',
      quickAnswer: '웹 Pointer Events API를 통해 포인터 궤적과 동시 인식 손가락 수, 보고 주사율(Hz)을 실시간 시각화하여 터치패드 모서리나 특정 줄의 데드존을 점검합니다.',
      howTo: [
        { name: '캔버스 영역 전체를 손가락으로 문지르기', text: '선이 끊기거나 인식이 누락되는 구간이 없는지 확인하세요.' },
        { name: 'Clear Surface로 화면 초기화 후 재점검', text: 'Calibration Sweep 버튼으로 기본 그리드 응답도 바로 확인 가능합니다.' },
      ],
    },
  },
  mic_spectrum_analyzer: {
    es: {
      name: 'Analizador de Espectro y Frecuencia de Microfono',
      description: 'Visualiza el espectro de audio FFT y forma de onda en decibelios desde tu microfono en tiempo real mediante la Web Audio API.',
      quickAnswer: 'Este analizador de microfono calcula una Transformada Rapida de Fourier (FFT) local con Web Audio API para mostrar frecuencias dominantes, ruido de fondo y respuesta.',
      howTo: [
        { name: 'Pulsa Initialize Hardware Audit y permite microfono', text: 'Baja el volumen de altavoces antes de iniciar para evitar acoples.' },
        { name: 'Activa escala logaritmica para voz o musica', text: 'Ajusta el suavizado FFT para observar picos transitorios o promedios.' },
      ],
    },
    pt: {
      name: 'Analisador de Espectro e Frequencia do Microfone',
      description: 'Visualize o espectro de frequencias FFT em tempo real e picos em dB direto do seu microfone usando a Web Audio API no navegador.',
      quickAnswer: 'Este analisador executa Transformada Rapida de Fourier (FFT) localmente via Web Audio AnalyserNode para exibir espectro em escala linear ou logaritmica e frequencia dominante.',
      howTo: [
        { name: 'Clique em Initialize Hardware Audit', text: 'Conceda acesso ao microfone mantendo caixas de som baixas.' },
        { name: 'Ajuste suavizacao FFT e escala logaritmica', text: 'Use ruido ou voz para identificar cortes graves e picos agudos.' },
      ],
    },
    de: {
      name: 'Mikrofon Frequenz- & FFT-Spektrumanalysator',
      description: 'Visualisieren Sie Live-Mikrofonfrequenzen und dB-Pegel per Web Audio API FFT-Spektrum direkt im Browser ohne Audio-Upload.',
      quickAnswer: 'Dieser Echtzeit-RTA-Analysator berechnet mittels Web Audio AnalyserNode das lokale FFT-Frequenzspektrum Ihres Mikrofons mit einstellbarer Glattung und Log-Skala.',
      howTo: [
        { name: 'Hardware Audit starten und Mikrofon freigeben', text: 'Schalten Sie Lautsprecher stumm, um Ruckkopplungen zu vermeiden.' },
        { name: 'Logarithmische Achse und Glattung wahlen', text: 'Lesen Sie die dominante Grundfrequenz und Raumresonanzen live ab.' },
      ],
    },
    fr: {
      name: 'Analyseur de Spectre & Frequence Microphone',
      description: 'Affichez en direct le spectre FFT et l amplitude sonore de votre microphone grace a la Web Audio API directement dans votre navigateur.',
      quickAnswer: 'Cet analyseur audio calcule une transformee de Fourier rapide (FFT) locale via Web Audio AnalyserNode pour visualiser le bruit de fond et les pics de frequence.',
      howTo: [
        { name: 'Cliquez sur Initialize Hardware Audit', text: 'Autorisez le micro en baissant vos haut-parleurs pour eviter tout larsen.' },
        { name: 'Reglez le lissage et l echelle log', text: 'Inspectez la frequence dominante et la courbe en dB en temps reel.' },
      ],
    },
    ja: {
      name: 'マイク周波数・FFTリアルタイムスペクトラム解析',
      description: 'Web Audio APIでマイク入力のFFT周波数スペクトラムとdB波形をブラウザ上でリアルタイム可視化し、ノイズ床や音質を確認できます。',
      quickAnswer: 'ブラウザ標準のWeb Audio API AnalyserNodeを使用してマイク入力の高速フーリエ変換(FFT)をローカル実行し、ピーク周波数や部屋の反響特性を可視化します。',
      howTo: [
        { name: 'Initialize Hardware Auditを押してマイク許可', text: 'ハウリング防止のためスピーカー音量を下げて開始してください。' },
        { name: '対数スケールと平滑化スライダーを調整', text: '発声や楽器音の主要周波数とノイズレベルを確認できます。' },
      ],
    },
    ko: {
      name: '마이크 주파수 및 실시간 FFT 스펙트럼 분석기',
      description: 'Web Audio API로 마이크 입력의 실시간 FFT 주파수 스펙트럼과 데시벨 파형을 서버 전송 없이 브라우저에서 바로 시각화하세요.',
      quickAnswer: 'Web Audio AnalyserNode로 마이크 신호의 고속 푸리에 변환(FFT) 스펙트럼을 로컬 계산해 주요 피크 주파수, 노이즈 플로어, 로그 대역 응답을 실시간 표시합니다.',
      howTo: [
        { name: 'Initialize Hardware Audit 클릭 후 마이크 허용', text: '하울링 방지를 위해 스피커 소리를 줄인 뒤 시작하세요.' },
        { name: '로그 스케일 및 스무딩 슬라이더 조절', text: '지배 주파수 수치와 대역별 데시벨 분포를 실시간 확인하세요.' },
      ],
    },
  },
};

export function getToolAlternates(slug: string) {
  const base = 'https://toolkitgen.com';
  return [
    { hreflang: 'en', href: `${base}/tool/${slug}` },
    ...SUPPORTED_LANGS.map((l) => ({ hreflang: l, href: `${base}/${l}/tool/${slug}` })),
    { hreflang: 'x-default', href: `${base}/tool/${slug}` },
  ];
}

export function getLocalizedToolData(lang: SupportedLang, slug: string): LocalizedToolEntry | null {
  return TOOL_TRANSLATIONS[slug]?.[lang] || WAVE2_TRANSLATIONS[slug]?.[lang] || null;
}
