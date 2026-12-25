import type { SupportedLang } from './i18n-tools';

export interface LocalizedToolEntry {
  name: string;
  description: string;
  quickAnswer: string;
  howTo: Array<{ name: string; text: string }>;
}

export const WAVE2_I18N_SLUGS = [
  'smd_resistor_capacitor_decoder',
  'touchscreen_deadzone_ghost_test',
  'bluetooth_audio_latency_test',
  'env_secret_scrubber',
  'mcp_config_converter',
  'speaker_water_eject_test',
  'camera_dead_pixel_test',
  'screenshot_secret_scanner',
  'dead_pixel_check',
  'mouse_polling_rate_hz',
] as const;

export const WAVE2_TRANSLATIONS: Record<string, Record<SupportedLang, LocalizedToolEntry>> = {
  smd_resistor_capacitor_decoder: {
    es: {
      name: 'Decodificador SMD Resistencia y Cond.',
      description: 'Decodifica codigos SMD de 3 y 4 digitos, EIA-96 y condensadores ceramicos (104, 103) localmente con lupa de camara macro.',
      quickAnswer: 'Calcula ohmios y faradios desde marcas SMD (103, 4R7, 01C, 1002) y condensadores ceramicos (104 = 100 nF) en tu navegador, con lupa de camara opcional.',
      howTo: [
        { name: 'Elige Resistencia SMD o Condensador', text: 'Selecciona la pestana adecuada o abre la lupa macro para leer marcas pequenas.' },
        { name: 'Introduce el codigo impreso', text: 'Escribe 103, 4R7, 01C o 104 para ver el valor exacto y tolerancia.' },
      ],
    },
    pt: {
      name: 'Decodificador Resistor SMD e Capacitor',
      description: 'Decodifique codigos SMD de 3/4 digitos, EIA-96 e capacitores ceramicos (104, 103) no navegador com lupa de camera macro.',
      quickAnswer: 'Converta marcacoes SMD (103, 4R7, 01C, 1002) e capacitores ceramicos (104 = 100 nF) localmente no navegador com lupa macro opcional.',
      howTo: [
        { name: 'Selecione Resistor SMD ou Capacitor', text: 'Escolha o componente ou ative a lupa macro da camera traseira.' },
        { name: 'Digite o codigo impresso', text: 'Informe 103, 4R7, 01C ou 104 para obter o valor e tolerancia.' },
      ],
    },
    de: {
      name: 'SMD Widerstand & Kondensator Rechner',
      description: 'Dekodieren Sie 3-/4-stellige SMD-Widerstande, EIA-96 und Keramikkondensatoren (104, 103) lokal mit Makro-Kameralupe.',
      quickAnswer: 'Berechnet Ohm und Farad aus SMD-Codes (103, 4R7, 01C, 1002) und Keramikkondensatoren (104 = 100 nF) lokal im Browser inkl. optionaler Makrolupe.',
      howTo: [
        { name: 'Widerstand oder Kondensator wahlen', text: 'Wechseln Sie zwischen SMD-Widerstand, Kondensator oder Makrolupe.' },
        { name: 'Aufdruck eingeben', text: 'Geben Sie 103, 4R7, 01C oder 104 fur Wert und Toleranz ein.' },
      ],
    },
    fr: {
      name: 'Decodeur Resistance SMD et Condensateur',
      description: 'Decodez les codes SMD 3/4 chiffres, EIA-96 et condensateurs ceramiques (104, 103) localement avec loupe camera macro.',
      quickAnswer: 'Convertit les marquages SMD (103, 4R7, 01C, 1002) et condensateurs ceramiques (104 = 100 nF) dans le navigateur avec loupe macro optionnelle.',
      howTo: [
        { name: 'Choisissez Resistance ou Condensateur', text: 'Selectionnez le composant ou activez la loupe macro arriere.' },
        { name: 'Saisissez le marquage imprime', text: 'Entrez 103, 4R7, 01C ou 104 pour afficher la valeur exacte.' },
      ],
    },
    ja: {
      name: 'SMD抵抗・セラミックコンデンサ計算',
      description: '3桁・4桁・R表記・EIA-96のチップ抵抗とセラミックコンデンサ(104/103)をブラウザで即座に計算。マクロ拡大鏡付き。',
      quickAnswer: '103・4R7・01C・1002などのSMD抵抗コードと104(100nF)コンデンサ表記をローカルで解読し、任意のカメラ拡大鏡で微細印字を確認できます。',
      howTo: [
        { name: '抵抗またはコンデンサを選択', text: '用途に合わせてタブを切り替え、必要ならカメラ拡大鏡を起動します。' },
        { name: '印字コードを入力', text: '103・01C・104などを入力すると抵抗値・静電容量が表示されます。' },
      ],
    },
    ko: {
      name: 'SMD 저항 및 세라믹 커패시터 계산기',
      description: '3/4자리, R표기, EIA-96 SMD 저항 코드와 세라믹 커패시터(104, 103) 값을 브라우저에서 바로 계산하고 매크로 돋보기로 확인하세요.',
      quickAnswer: '103, 4R7, 01C, 1002 SMD 저항 및 104(100nF) 커패시터 코드를 브라우저에서 즉시 해독하며 후면 카메라 매크로 돋보기를 지원합니다.',
      howTo: [
        { name: '저항 또는 커패시터 탭 선택', text: '부품 종류를 선택하거나 매크로 카메라 돋보기 탭을 여세요.' },
        { name: '인쇄 코드 입력', text: '103, 01C, 104 등을 입력하면 정확한 수치와 오차가 표시됩니다.' },
      ],
    },
  },
  touchscreen_deadzone_ghost_test: {
    es: {
      name: 'Test Pantalla Tactil y Toques Fantasma',
      description: 'Detecta zonas muertas tactiles, limite multitactil y toques fantasma en 30 segundos en pantalla completa desde el navegador.',
      quickAnswer: 'Comprueba zonas muertas en cuadricula a pantalla completa, cuenta dedos simultaneos y registra coordenadas de toques fantasma durante 30 segundos.',
      howTo: [
        { name: 'Abre la cuadricula en pantalla completa', text: 'Desliza por bordes, esquinas y centro para detectar celdas sin respuesta.' },
        { name: 'Ejecuta el registro inactivo de 30s', text: 'Apoya el telefono sin tocarlo para detectar pulsaciones fantasma.' },
      ],
    },
    pt: {
      name: 'Teste de Tela Touch e Toque Fantasma',
      description: 'Verifique zonas mortas do touchscreen, limite multitoque e toques fantasmas em 30 segundos em tela cheia no navegador.',
      quickAnswer: 'Teste zonas mortas na grade em tela cheia, conte toques simultaneos e registre coordenadas de toques fantasmas por 30 segundos localmente.',
      howTo: [
        { name: 'Abra a grade em tela cheia', text: 'Deslize pelas bordas e cantos para identificar falhas do digitizer.' },
        { name: 'Inicie o monitor de 30 segundos', text: 'Deixe o celular parado na mesa para registrar toques fantasmas.' },
      ],
    },
    de: {
      name: 'Touchscreen Test & Ghost-Touch Logger',
      description: 'Prufen Sie Smartphone- und Tablet-Touchscreens im Vollbild auf tote Zonen, Multitouch-Punkte und Ghost-Touches in 30 Sekunden.',
      quickAnswer: 'Testet tote Zonen im Vollbild-Raster, zahlt gleichzeitige Finger und protokolliert Ghost-Touch-Koordinaten uber 30 Sekunden lokal im Browser.',
      howTo: [
        { name: 'Vollbild-Raster starten', text: 'Wischen Sie uber alle Rander und Ecken und testen Sie Multitouch.' },
        { name: '30-Sekunden-Leerlauf starten', text: 'Legen Sie das Gerat ruhig ab, um Phantom-Eingaben zu erfassen.' },
      ],
    },
    fr: {
      name: 'Test Ecran Tactile et Touches Fantomes',
      description: 'Testez les zones mortes tactiles, le multi-touch et les clics fantomes sur 30 secondes en plein ecran dans votre navigateur.',
      quickAnswer: 'Verifie les zones mortes sur une grille plein ecran, compte les doigts simultanes et enregistre les touches fantomes pendant 30 secondes.',
      howTo: [
        { name: 'Lancez la grille plein ecran', text: 'Balayez chaque bord et coin pour reperer les zones sans reponse.' },
        { name: 'Lancez le journal inactif 30s', text: 'Posez le telephone sans y toucher pour enregistrer les clics fantomes.' },
      ],
    },
    ja: {
      name: 'タッチパネル反応・ゴーストタッチ検査',
      description: 'スマホ・タブレットのタッチ無反応エリア、マルチタッチ同時点数、30秒放置ゴーストタッチ座標をブラウザで検証できます。',
      quickAnswer: '全画面グリッドでタッチ抜けや同時認識点数を検査し、30秒間の放置ログでゴーストタッチ発生座標と頻度をローカル記録します。',
      howTo: [
        { name: '全画面デッドゾーングリッドを開く', text: '端や四隅をなぞり、反応しないマスがないか確認します。' },
        { name: '30秒ゴーストタッチ記録を実行', text: '端末を机に置いて触れずに待機し、誤反応の座標を記録します。' },
      ],
    },
    ko: {
      name: '터치스크린 불량 영역 및 고스트 터치 테스트',
      description: '스마트폰 및 태블릿 터치 불량 구역, 멀티터치 동시 인식 개수, 30초 유휴 고스트 터치 좌표를 브라우저에서 바로 점검하세요.',
      quickAnswer: '전체화면 그리드로 터치 무반응 구역과 멀티터치 개수를 측정하고, 30초 대기 로거로 고스트 터치 좌표와 발생 빈도를 로컬 기록합니다.',
      howTo: [
        { name: '전체화면 그리드 테스트 실행', text: '화면 모서리와 중앙을 천천히 문질러 반응하지 않는 칸을 확인하세요.' },
        { name: '30초 유휴 고스트 터치 로거 시작', text: '기기를 바닥에 두고 30초간 터치 없이 유령 입력 여부를 기록합니다.' },
      ],
    },
  },
  bluetooth_audio_latency_test: {
    es: {
      name: 'Test Latencia Audio Bluetooth (ms)',
      description: 'Mide el retraso de audio Bluetooth en milisegundos para auriculares, AirPods y barras de sonido con pulso WebAudio y destello.',
      quickAnswer: 'Mide el desfase A/V de auriculares Bluetooth en milisegundos usando un pulso WebAudio de 1 Hz sincronizado con destello visual y estimador de 10 toques.',
      howTo: [
        { name: 'Pulsa Start Audio Sync Pulse', text: 'Conecta tus auriculares Bluetooth e inicia el pulso local de 1 Hz.' },
        { name: 'Ajusta el deslizador positivo (+ms)', text: 'Desliza hasta que el destello y el pitido coincidan o usa 10 toques.' },
      ],
    },
    pt: {
      name: 'Teste de Latencia Audio Bluetooth (ms)',
      description: 'Meca o atraso de audio Bluetooth em milissegundos para fones, AirPods e soundbars usando pulso WebAudio e flash visual.',
      quickAnswer: 'Estime o atraso de fones Bluetooth em milissegundos com pulso WebAudio de 1 Hz sincronizado ao flash visual e teste de 10 toques.',
      howTo: [
        { name: 'Toque em Start Audio Sync Pulse', text: 'Conecte o fone Bluetooth e ative o clique local de 1 Hz.' },
        { name: 'Ajuste o offset positivo (+ms)', text: 'Alinhe o flash visual com o som ouvido ou use o modo 10 toques.' },
      ],
    },
    de: {
      name: 'Bluetooth Audio Latenz Test (ms)',
      description: 'Messen Sie die Bluetooth-Audio-Verzogerung in Millisekunden fur Kopfhorer, AirPods und Soundbars per WebAudio-Sync-Test.',
      quickAnswer: 'Bestimmt Bluetooth-Audio-Latenz in Millisekunden per WebAudio 1-Hz-Klick, visuellem Blitz-Abgleich (+ms) und 10-Tap-Durchschnitt.',
      howTo: [
        { name: 'Audio Sync Pulse starten', text: 'Kopfhorer verbinden und den lokalen 1-Hz-Klick per Klick starten.' },
        { name: 'Positiven Offset (+ms) angleichen', text: 'Schieben bis Blitz und Ton gleichzeitig wirken oder 10-Tap nutzen.' },
      ],
    },
    fr: {
      name: 'Test Latence Audio Bluetooth (ms)',
      description: 'Mesurez le decalage audio Bluetooth en millisecondes pour ecouteurs, AirPods et barres de son avec flash visuel WebAudio.',
      quickAnswer: 'Mesure la latence audio Bluetooth en millisecondes via un clic WebAudio 1 Hz synchronise a un flash visuel (+ms) et un estimateur sur 10 taps.',
      howTo: [
        { name: 'Demarrez le clic WebAudio 1 Hz', text: 'Connectez vos ecouteurs puis lancez la synchronisation locale.' },
        { name: 'Reglez le decalage positif (+ms)', text: 'Alignez le flash avec le bip ou utilisez le mode 10 taps.' },
      ],
    },
    ja: {
      name: 'Bluetooth音声遅延・リップシンク測定',
      description: 'ワイヤレスイヤホン・AirPods・サウンドバーの音声遅延(ms)をWebAudioと視覚フラッシュ同期および10回タップで測定。',
      quickAnswer: 'WebAudio 1Hzクリック音と視覚フラッシュのズレ(+ms)調整、または10回タップ平均でBluetooth遅延をローカル測定します。',
      howTo: [
        { name: 'Start Audio Sync Pulseを押す', text: 'Bluetooth機器を接続し、ローカル1Hzクリック音を開始します。' },
        { name: 'プラス(+ms)オフセットを調整', text: 'フラッシュと音が一致する値に合わせるか10回タップで計測します。' },
      ],
    },
    ko: {
      name: '블루투스 오디오 지연 시간 측정 (ms)',
      description: '무선 이어폰, 에어팟, 사운드바의 블루투스 오디오 지연(ms)을 WebAudio 1Hz 클릭음과 시각 플래시 동기화로 측정하세요.',
      quickAnswer: 'WebAudio 1Hz 클릭과 시각 플래시 오프셋(+ms) 맞춤 또는 10회 탭 평균으로 블루투스 음향 지연 시간을 로컬 측정합니다.',
      howTo: [
        { name: 'Start Audio Sync Pulse 클릭', text: '블루투스 이어폰을 연결한 뒤 1Hz 동기화 펄스를 시작하세요.' },
        { name: '양수(+ms) 오프셋 조절', text: '소리와 화면 플래시가 일치하도록 맞추거나 10회 탭 모드를 사용하세요.' },
      ],
    },
  },
  env_secret_scrubber: {
    es: {
      name: 'Limpiador de Secretos .env y Logs',
      description: 'Oculta claves API, JWT, URLs de bases de datos, correos e IPs en archivos .env y trazas con marcadores deterministas.',
      quickAnswer: 'Reemplaza claves API, JWT, URLs de BD e IPs en archivos .env y logs por marcadores como <AWS_KEY_1> en memoria local y restaura respuestas de IA.',
      howTo: [
        { name: 'Pega tu .env o traza de error', text: 'Elige un formato de ejemplo o pega tu texto sin subir datos.' },
        { name: 'Revisa el diff y desenmascara', text: 'Comprueba la pestana Diff antes de copiar y restaura respuestas en Unmask.' },
      ],
    },
    pt: {
      name: 'Limpador de Segredos .env e Stack Trace',
      description: 'Mascare chaves API, JWTs, URLs de banco, e-mails e IPs em arquivos .env e logs com marcadores deterministicos no navegador.',
      quickAnswer: 'Substitui chaves API, JWTs, URLs de banco e IPs em .env e stack traces por marcadores como <AWS_KEY_1> localmente e desmascara respostas de IA.',
      howTo: [
        { name: 'Cole seu .env ou stack trace', text: 'Selecione um preset ou cole seus logs no campo de entrada.' },
        { name: 'Confira o diff antes de colar', text: 'Revise cada linha alterada e use Unmask para restaurar respostas.' },
      ],
    },
    de: {
      name: '.env & Stack-Trace Secret Scrubber',
      description: 'Bereinigen Sie API-Keys, JWTs, Datenbank-URLs, E-Mails und IPs in .env-Dateien und Logs lokal mit deterministischen Platzhaltern.',
      quickAnswer: 'Ersetzt API-Schlussel, JWTs, DB-URLs und IPs in .env-Dateien und Stack-Traces lokal im Speicher durch <AWS_KEY_1> inkl. KI-Antwort-Demaskierung.',
      howTo: [
        { name: '.env oder Log einfugen', text: 'Wahlen Sie ein Preset oder fugen Sie Ihren Text lokal ein.' },
        { name: 'Diff prufen und kopieren', text: 'Kontrollieren Sie den Diff vor dem Teilen und nutzen Sie Unmask.' },
      ],
    },
    fr: {
      name: 'Nettoyeur de Secrets .env et Logs',
      description: 'Masquez cles API, JWT, URLs BDD, e-mails et IP dans vos fichiers .env et traces avec des balises deterministes en local.',
      quickAnswer: 'Remplace cles API, JWT, URLs de base et IP par des jetons deterministes (<AWS_KEY_1>) en memoire locale avec demasquage des reponses IA.',
      howTo: [
        { name: 'Collez votre .env ou trace', text: 'Choisissez un modele ou collez vos logs sans aucun envoi reseau.' },
        { name: 'Verifiez le diff puis copiez', text: 'Inspectez chaque ligne masquee avant partage et restaurez via Unmask.' },
      ],
    },
    ja: {
      name: '.env・スタックトレース秘密情報マスク',
      description: '.envやログ内のAPIキー・JWT・DB URL・IPをブラウザ内で決定論的プレースホルダに置換し、AI返信をローカル復元できます。',
      quickAnswer: '.env・YAML・ログのAPIキーやDB接続文字列を<AWS_KEY_1>等にメモリ内置換し、AIの回答をローカルで元の値に復元できます。',
      howTo: [
        { name: '.envやエラーログを貼り付け', text: '形式プリセットを選ぶか生テキストを貼り付けます。' },
        { name: 'Diffを確認してコピー・復元', text: '置換差分を確認後に共有し、UnmaskタブでAI返信を復元します。' },
      ],
    },
    ko: {
      name: '.env 및 스택 트레이스 시크릿 마스킹',
      description: '.env 파일과 로그의 API 키, JWT, DB URL, 이메일, IP를 브라우저 메모리에서 플레이스홀더로 치환하고 AI 응답을 복원하세요.',
      quickAnswer: 'API 키, JWT, DB URL 등을 <AWS_KEY_1> 같은 결정적 플레이스홀더로 로컬 마스킹하고 AI 답변을 메모리에서 원본 복원합니다.',
      howTo: [
        { name: '.env 또는 스택 트레이스 입력', text: '샘플 프리셋을 선택하거나 원본 로그를 붙여넣으세요.' },
        { name: 'Diff 검토 후 복사 및 복원', text: '변경된 줄을 확인한 뒤 공유하고 Unmask 탭에서 답변을 복원하세요.' },
      ],
    },
  },
  mcp_config_converter: {
    es: {
      name: 'Conversor Config MCP (JSON y TOML)',
      description: 'Convierte configuraciones MCP entre Claude Code, Cursor, VS Code, Gemini CLI, OpenAI Codex TOML y OpenCode en el navegador.',
      quickAnswer: 'Traduce servidores MCP entre .mcp.json, .cursor/mcp.json, .vscode/mcp.json, settings.json, config.toml y opencode.json localmente con alertas de secretos.',
      howTo: [
        { name: 'Elige cliente origen y destino', text: 'Selecciona los dos clientes MCP y pega tu JSON o TOML.' },
        { name: 'Revisa alertas y copia', text: 'Comprueba avisos de variables o tokens antes de guardar el archivo.' },
      ],
    },
    pt: {
      name: 'Conversor Config MCP (JSON e TOML)',
      description: 'Converta configuracoes MCP entre Claude Code, Cursor, VS Code, Gemini CLI, OpenAI Codex TOML e OpenCode no navegador.',
      quickAnswer: 'Traduz servidores MCP entre .mcp.json, .cursor/mcp.json, .vscode/mcp.json, settings.json, config.toml e opencode.json localmente.',
      howTo: [
        { name: 'Escolha origem e destino', text: 'Selecione os clientes MCP e cole seu JSON ou TOML.' },
        { name: 'Verifique avisos e copie', text: 'Confira alertas de variaveis ou tokens antes de salvar.' },
      ],
    },
    de: {
      name: 'MCP Konfigurations-Konverter',
      description: 'Konvertieren Sie MCP-Server zwischen Claude Code, Cursor, VS Code, Gemini CLI, OpenAI Codex TOML und OpenCode lokal im Browser.',
      quickAnswer: 'Ubersetzt MCP-Konfigurationen zwischen .mcp.json, .cursor/mcp.json, .vscode/mcp.json, settings.json, config.toml und opencode.json lokal.',
      howTo: [
        { name: 'Quelle und Ziel wahlen', text: 'Wahlen Sie Quell- und Ziel-Client und fugen Sie JSON/TOML ein.' },
        { name: 'Warnungen prufen und kopieren', text: 'Pruefen Sie Hinweise zu Variablen und Tokens vor dem Speichern.' },
      ],
    },
    fr: {
      name: 'Convertisseur Config MCP (JSON/TOML)',
      description: 'Convertissez vos configs MCP entre Claude Code, Cursor, VS Code, Gemini CLI, OpenAI Codex TOML et OpenCode dans le navigateur.',
      quickAnswer: 'Convertit les serveurs MCP entre .mcp.json, .cursor/mcp.json, .vscode/mcp.json, settings.json, config.toml et opencode.json en local.',
      howTo: [
        { name: 'Choisissez source et cible', text: 'Selectionnez les deux clients MCP puis collez votre fichier.' },
        { name: 'Verifiez les alertes et copiez', text: 'Controlez les avertissements sur les variables avant sauvegarde.' },
      ],
    },
    ja: {
      name: 'MCP設定コンバーター (JSON/TOML)',
      description: 'Claude Code・Cursor・VS Code・Gemini CLI・OpenAI Codex TOML・OpenCode間でMCP設定をローカル変換します。',
      quickAnswer: '主要6クライアント間のMCP設定(.mcp.json・config.toml・opencode.json等)の変数記法とトランスポートをブラウザ内で相互変換します。',
      howTo: [
        { name: '変換元と変換先を選択', text: '対象クライアントを選びJSONまたはTOMLを貼り付けます。' },
        { name: '警告を確認してコピー', text: 'トークン直書きや非対応フィールド警告を確認して保存します。' },
      ],
    },
    ko: {
      name: 'MCP 설정 변환기 (JSON 및 TOML)',
      description: 'Claude Code, Cursor, VS Code, Gemini CLI, OpenAI Codex TOML, OpenCode 간 MCP 서버 설정을 브라우저에서 즉시 변환하세요.',
      quickAnswer: '6개 주요 MCP 클라이언트의 JSON/TOML 설정, 환경변수 문법, 전송 방식을 브라우저 메모리에서 로컬 변환하고 보안 경고를 표시합니다.',
      howTo: [
        { name: '원본 및 대상 클라이언트 선택', text: '변환할 클라이언트 두 개를 고르고 설정을 붙여넣으세요.' },
        { name: '경고 확인 후 출력 복사', text: '하드코딩된 토큰 및 미지원 필드 경고를 확인한 뒤 저장하세요.' },
      ],
    },
  },
  speaker_water_eject_test: {
    es: {
      name: 'Expulsar Agua del Altavoz (165 Hz)',
      description: 'Genera pulsos de 165 Hz para expulsar humedad del altavoz del movil y realiza barridos de 20 Hz a 20 kHz localmente.',
      quickAnswer: 'Utiliza WebAudio a 165 Hz en pulsos para ayudar a vibrar gotas atrapadas en la rejilla del altavoz y prueba canales izquierdo/derecho.',
      howTo: [
        { name: 'Sube el volumen y activa 165 Hz', text: 'Coloca el altavoz hacia abajo y ejecuta el modo de pulsos.' },
        { name: 'Verifica con barrido de frecuencia', text: 'Usa el barrido 20 Hz-20 kHz y prueba estereo L/R.' },
      ],
    },
    pt: {
      name: 'Ejetar Agua do Alto-Falante (165 Hz)',
      description: 'Use pulsos de 165 Hz para expelir agua da grade do alto-falante do celular e teste varredura de 20 Hz a 20 kHz no navegador.',
      quickAnswer: 'Sintetiza pulsos de 165 Hz via WebAudio para ajudar a vibrar goticulas presas na grade do alto-falante e testa canais L/R.',
      howTo: [
        { name: 'Aumente o volume e inicie 165 Hz', text: 'Aponte o alto-falante para baixo durante os ciclos de pulso.' },
        { name: 'Teste a clareza com varredura', text: 'Execute a varredura de frequencia e o teste estereo.' },
      ],
    },
    de: {
      name: 'Lautsprecher Wasser Auswerfen (165Hz)',
      description: 'Erzeugen Sie 165-Hz-Impulse zum Entfernen von Wasser aus Handy-Lautsprechern sowie 20-Hz-20-kHz-Frequenzsweeps im Browser.',
      quickAnswer: 'Erzeugt lokale 165-Hz-WebAudio-Impulse, um Feuchtigkeit aus Lautsprechergittern zu losen, plus Links/Rechts- und Sweep-Test.',
      howTo: [
        { name: 'Lautstarke erhohen & 165 Hz starten', text: 'Halten Sie den Lautsprecher beim Pulsieren nach unten.' },
        { name: 'Mit Frequenz-Sweep prufen', text: 'Testen Sie danach 20 Hz-20 kHz und Stereo L/R.' },
      ],
    },
    fr: {
      name: 'Ejecter Eau Haut-Parleur (165 Hz)',
      description: 'Generez des impulsions 165 Hz pour evacuer l eau du haut-parleur mobile et testez le balayage 20 Hz-20 kHz en local.',
      quickAnswer: 'Produit des impulsions WebAudio 165 Hz pour aider a chasser les gouttelettes de la grille haut-parleur avec test stereo L/R.',
      howTo: [
        { name: 'Montez le volume et lancez 165 Hz', text: 'Orientez le haut-parleur vers le bas pendant les impulsions.' },
        { name: 'Controlez avec le balayage audio', text: 'Verifiez la nettete de 20 Hz a 20 kHz et les canaux L/R.' },
      ],
    },
    ja: {
      name: 'スピーカー水抜き音 (165Hz) テスト',
      description: 'スマホスピーカーに詰まった水滴を振動で排出する165Hzパルス音と20Hz-20kHz周波数スイープをブラウザで再生。',
      quickAnswer: 'WebAudioの165Hz低周波パルスでスピーカーメッシュの水滴排出を補助し、左右ステレオと周波数スイープで音質を確認できます。',
      howTo: [
        { name: '音量を上げて165Hzパルス再生', text: 'スピーカーを下向きにして数回パルスを実行します。' },
        { name: 'スイープ音でこもりを確認', text: '20Hz-20kHzスイープと左右チャンネルをチェックします。' },
      ],
    },
    ko: {
      name: '스피커 물빼기 소리 (165Hz) 테스트',
      description: '165Hz 저주파 펄스음으로 스마트폰 스피커 물기 배출을 돕고 20Hz-20kHz 주파수 스윕과 좌우 채널을 점검하세요.',
      quickAnswer: 'WebAudio 165Hz 펄스 진동으로 스피커 그릴의 물방울 제거를 돕고 좌우 스테레오 및 주파수 스윕으로 음질을 확인합니다.',
      howTo: [
        { name: '볼륨을 높이고 165Hz 모드 실행', text: '스피커가 아래를 향하도록 두고 펄스음을 재생하세요.' },
        { name: '주파수 스윕으로 음질 확인', text: '20Hz-20kHz 스윕과 L/R 채널 밸런스를 확인합니다.' },
      ],
    },
  },
  camera_dead_pixel_test: {
    es: {
      name: 'Test Pixeles Muertos de Camara',
      description: 'Analiza fotos de cuadro oscuro o webcam localmente para detectar pixeles calientes, atascados o muertos y resolucion exacta.',
      quickAnswer: 'Examina fotogramas oscuros o claros en Canvas local para localizar pixeles calientes/muertos y reportar megapixeles y relacion de aspecto.',
      howTo: [
        { name: 'Sube una foto oscura o captura webcam', text: 'Tapa la lente para detectar pixeles calientes en cuadro oscuro.' },
        { name: 'Revisa coordenadas y megapixeles', text: 'Inspecciona los pixeles marcados y la resolucion nativa.' },
      ],
    },
    pt: {
      name: 'Teste de Pixels Mortos de Camera',
      description: 'Analise fotos de quadro escuro ou webcam localmente para detectar pixels quentes/mortos e resolucao exata em megapixels.',
      quickAnswer: 'Inspeciona quadros escuros ou claros em Canvas local para detectar pixels quentes/presos e informar megapixels e proporcao.',
      howTo: [
        { name: 'Envie foto escura ou capture webcam', text: 'Tampe a lente para destacar pixels quentes no sensor.' },
        { name: 'Analise coordenadas detectadas', text: 'Veja os pontos marcados e a resolucao nativa do sensor.' },
      ],
    },
    de: {
      name: 'Kamera Hot- & Dead-Pixel Test',
      description: 'Prufen Sie Dunkelbilder oder Webcam-Aufnahmen lokal auf Hot-Pixel, Stuck-Pixel und exakte Megapixel-Auflosung.',
      quickAnswer: 'Analysiert Dunkel- und Hellbilder lokal im Browser-Canvas auf heisse/tote Sensorpixel und zeigt exakte Megapixel und Seitenverhaltnis.',
      howTo: [
        { name: 'Dunkelbild laden oder Webcam starten', text: 'Objektiv abdecken, um helle Hot-Pixel sichtbar zu machen.' },
        { name: 'Markierte Pixel prufen', text: 'Koordinaten und native Auflosung direkt lokal ablesen.' },
      ],
    },
    fr: {
      name: 'Test Pixels Morts Capteur Camera',
      description: 'Analysez une image noire ou webcam localement pour detecter pixels chauds/morts, megapixels exacts et ratio d image.',
      quickAnswer: 'Analyse les images sombres ou claires sur Canvas local pour reperer les pixels chauds/morts et afficher la resolution en megapixels.',
      howTo: [
        { name: 'Chargez une photo noire ou webcam', text: 'Couvrez l objectif pour reveler les pixels chauds du capteur.' },
        { name: 'Inspectez les coordonnees', text: 'Consultez les pixels signales et la definition native.' },
      ],
    },
    ja: {
      name: 'カメラセンサー・ホットピクセル検査',
      description: '暗フレーム写真やWebカメラ映像をブラウザ内で解析し、ホットピクセル・デッドピクセル座標と実解像度を検出します。',
      quickAnswer: 'レンズを覆った暗フレーム画像をローカルCanvasで解析し、輝点(ホットピクセル)・欠陥画素の位置と実メガピクセル数を表示します。',
      howTo: [
        { name: '暗フレーム読込またはカメラ撮影', text: 'レンズキャップを閉じた写真やサンプル画像を読み込みます。' },
        { name: '検出座標と解像度を確認', text: 'しきい値を調整して異常画素の位置と比率を確認します。' },
      ],
    },
    ko: {
      name: '카메라 핫픽셀 및 데드픽셀 검사',
      description: '어두운 프레임 사진이나 웹캠 스냅샷을 브라우저에서 로컬 분석해 핫픽셀, 데드픽셀 좌표와 정확한 화소 수를 확인하세요.',
      quickAnswer: '다크 프레임 이미지를 로컬 Canvas로 스캔해 핫/스턱/데드 픽셀 좌표와 실제 메가픽셀 해상도 및 화면비를 분석합니다.',
      howTo: [
        { name: '다크 프레임 업로드 또는 웹캠 캡처', text: '렌즈를 가린 사진이나 샘플 프레임을 불러오세요.' },
        { name: '감지된 픽셀 좌표 확인', text: '임계값을 조절해 이상 픽셀 위치와 해상도를 확인합니다.' },
      ],
    },
  },
  screenshot_secret_scanner: {
    es: {
      name: 'Censurar Capturas y Claves API',
      description: 'Oculta claves API, tokens y correos en capturas con bloqueo o pixelado irreversible en Canvas local antes de compartir.',
      quickAnswer: 'Pega o arrastra una captura en Canvas local para aplicar censura negra o pixelado irreversible y exportar un PNG limpio sin metadatos.',
      howTo: [
        { name: 'Pega o selecciona tu captura', text: 'Usa Ctrl/Cmd+V o carga una imagen directamente en el navegador.' },
        { name: 'Pinta cajas y exporta PNG limpio', text: 'Aplica bloqueo solido o pixelado y descarga el PNG aplanado.' },
      ],
    },
    pt: {
      name: 'Censurar Capturas e Chaves API',
      description: 'Oculte chaves API, tokens e e-mails em prints com tarja preta ou pixelizacao irreversivel em Canvas local antes de compartilhar.',
      quickAnswer: 'Cole ou carregue um print em Canvas local para aplicar tarja preta ou pixelizacao permanente e exportar PNG limpo sem EXIF.',
      howTo: [
        { name: 'Cole ou abra a captura de tela', text: 'Use Ctrl/Cmd+V ou selecione o arquivo no navegador.' },
        { name: 'Marque areas e exporte PNG', text: 'Pinte as regioes sensiveis e salve o PNG achatado.' },
      ],
    },
    de: {
      name: 'Screenshot API-Key Schwarzungstool',
      description: 'Schwarzen oder verpixeln Sie API-Keys, Tokens und E-Mails auf Screenshots irreversibel im lokalen Canvas vor dem Teilen.',
      quickAnswer: 'Fugen Sie Screenshots im lokalen Canvas ein, uberdecken Sie sensible Stellen mit Schwarz oder grobem Raster und exportieren Sie ein sauberes PNG.',
      howTo: [
        { name: 'Screenshot einfugen oder laden', text: 'Per Strg/Cmd+V oder Dateiauswahl lokal offnen.' },
        { name: 'Bereiche schwarzen & exportieren', text: 'Markieren Sie Tokens und speichern Sie das flache PNG.' },
      ],
    },
    fr: {
      name: 'Masqueur de Cles API sur Capture',
      description: 'Masquez cles API, jetons et e-mails sur vos captures par noir ou pixelisation irreversible sur Canvas local avant partage.',
      quickAnswer: 'Collez une capture sur Canvas local pour appliquer un masquage noir ou pixelise irreversible et exporter un PNG aplati sans EXIF.',
      howTo: [
        { name: 'Collez ou importez votre capture', text: 'Utilisez Ctrl/Cmd+V ou choisissez un fichier image.' },
        { name: 'Masquez puis exportez en PNG', text: 'Tracez les rectangles sur les secrets et telechargez le PNG.' },
      ],
    },
    ja: {
      name: 'スクショAPIキー黒塗り・モザイク',
      description: 'スクリーンショット内のAPIキー・トークン・メールをローカルCanvasで不可逆黒塗り・モザイク処理しPNG出力できます。',
      quickAnswer: '画像を貼り付けて黒塗りまたは粗いモザイクでピクセルを完全に上書きし、EXIFも除去した安全なPNGとしてローカル保存します。',
      howTo: [
        { name: 'スクリーンショットを貼付・選択', text: 'Ctrl/Cmd+Vまたはファイル選択で読み込みます。' },
        { name: '隠す範囲をドラッグしてPNG出力', text: '黒塗り/モザイクを選びフラット化PNGをダウンロードします。' },
      ],
    },
    ko: {
      name: '스크린샷 API 키 가리기 및 모자이크',
      description: '스크린샷 속 API 키, 토큰, 이메일을 로컬 Canvas에서 복원 불가능한 검정 가림 또는 모자이크 처리 후 PNG로 저장하세요.',
      quickAnswer: '이미지를 붙여넣고 검정 마스킹이나 굵은 모자이크로 픽셀을 영구 덮어쓰기한 뒤 EXIF가 제거된 PNG를 로컬 저장합니다.',
      howTo: [
        { name: '스크린샷 붙여넣기 또는 불러오기', text: 'Ctrl/Cmd+V 또는 파일 선택으로 이미지를 여세요.' },
        { name: '민감 영역 드래그 후 PNG 저장', text: '가릴 영역을 지정하고 병합된 PNG를 내보내세요.' },
      ],
    },
  },
  dead_pixel_check: {
    es: {
      name: 'Test de Pixeles Muertos en Pantalla',
      description: 'Detecta pixeles muertos, atascados y defectos de subpixel con pantallas completas en rojo, verde, azul, blanco y negro.',
      quickAnswer: 'Muestra fondos puros rojo, verde, azul, blanco y negro a pantalla completa para detectar pixeles muertos, brillantes o atascados al instante.',
      howTo: [
        { name: 'Abre el modo pantalla completa', text: 'Limpia el polvo del monitor antes de iniciar el ciclo.' },
        { name: 'Alterna los colores solidos', text: 'Inspecciona cada color puro para localizar puntos anormales.' },
      ],
    },
    pt: {
      name: 'Teste de Pixel Morto na Tela',
      description: 'Identifique pixels mortos, travados e falhas de subpixel com telas cheias em vermelho, verde, azul, branco e preto.',
      quickAnswer: 'Exibe cores solidas puras (RGB, branco e preto) em tela cheia para localizar pixels mortos ou travados em monitores e celulares.',
      howTo: [
        { name: 'Inicie o teste em tela cheia', text: 'Limpe a superficie da tela para nao confundir poeira.' },
        { name: 'Percorra todas as cores puras', text: 'Observe atentamente pontos pretos ou coloridos fixos.' },
      ],
    },
    de: {
      name: 'Pixelfehler Test (Dead Pixel Check)',
      description: 'Erkennen Sie tote, heisse oder festhangende Subpixel mit Vollbild-Farbflachen in Rot, Grun, Blau, Weiss und Schwarz.',
      quickAnswer: 'Zeigt reine Vollbild-Farbflachen (RGB, Weiss, Schwarz), um tote oder leuchtende Pixelfehler auf Monitoren und Handys sofort sichtbar zu machen.',
      howTo: [
        { name: 'Vollbild-Farbtest starten', text: 'Wischen Sie Staub vor dem Test vorsichtig vom Display.' },
        { name: 'Durch alle Farben schalten', text: 'Prufen Sie jede Farbe auf abweichende Bildpunkte.' },
      ],
    },
    fr: {
      name: 'Test de Pixels Morts Ecran',
      description: 'Reperez pixels morts, bloques ou sous-pixels defectueux en plein ecran avec des mires rouge, vert, bleu, blanc et noir.',
      quickAnswer: 'Affiche des ecrans unis rouge, vert, bleu, blanc et noir en plein ecran pour detecter immediatement les pixels morts ou figes.',
      howTo: [
        { name: 'Lancez le mode plein ecran', text: 'Nettoyez l ecran pour eviter de confondre poussiere et pixel.' },
        { name: 'Faites defiler les couleurs', text: 'Verifiez chaque couleur pure sur toute la dalle.' },
      ],
    },
    ja: {
      name: 'ドット抜け・常時点灯ピクセル検査',
      description: '赤・緑・青・白・黒の全画面単色表示でモニターやスマホのドット抜け・輝点・常時点灯ピクセルを素早く確認できます。',
      quickAnswer: 'RGB単色および白黒の全画面表示を切り替え、ディスプレイのドット抜け(黒点)や常時点灯サブピクセルを目視検査します。',
      howTo: [
        { name: '全画面モードを開始', text: '画面のホコリを拭き取ってからテストを開始します。' },
        { name: '各単色を切り替えて確認', text: '赤・緑・青・白・黒で異常な点がないか確認します。' },
      ],
    },
    ko: {
      name: '모니터 불량화소·데드픽셀 테스트',
      description: '빨강, 초록, 파랑, 흰색, 검정 전체화면 단색 패턴으로 모니터와 스마트폰의 불량화소 및 빛샘을 바로 확인하세요.',
      quickAnswer: '전체화면 RGB 및 흑백 단색 슬라이드로 디스플레이의 데드픽셀(암점)과 핫픽셀(휘점)을 빠르게 육안 검사합니다.',
      howTo: [
        { name: '전체화면 테스트 시작', text: '먼지와 혼동되지 않도록 화면을 먼저 닦아주세요.' },
        { name: '단색 화면 순차 전환', text: '각 색상에서 고정된 점이나 이상 화소를 찾으세요.' },
      ],
    },
  },
  mouse_polling_rate_hz: {
    es: {
      name: 'Test de Polling Rate de Raton (Hz)',
      description: 'Mide la tasa de sondeo real en Hz de tu raton gaming (125 Hz a 8000 Hz) usando Pointer Events coalescidos en el navegador.',
      quickAnswer: 'Calcula la frecuencia de reporte real en Hz de tu raton al moverlo en circulos mediante eventos coalescidos de alta precision.',
      howTo: [
        { name: 'Mueve el raton en circulos continuos', text: 'Desplaza el cursor rapido dentro del area de prueba.' },
        { name: 'Lee el pico y promedio en Hz', text: 'Comprueba si tu raton alcanza 1000 Hz, 4000 Hz u 8000 Hz.' },
      ],
    },
    pt: {
      name: 'Teste de Polling Rate do Mouse (Hz)',
      description: 'Meca a taxa de atualizacao real em Hz do seu mouse gamer (125 Hz a 8000 Hz) com Pointer Events coalescidos no navegador.',
      quickAnswer: 'Mede a frequencia real em Hz dos pacotes do mouse usando getCoalescedEvents localmente para validar 1000 Hz, 4000 Hz ou 8000 Hz.',
      howTo: [
        { name: 'Mova o mouse em circulos rapidos', text: 'Faca movimentos continuos dentro da area de medicao.' },
        { name: 'Confira media e pico em Hz', text: 'Compare a taxa medida com o perfil configurado no software.' },
      ],
    },
    de: {
      name: 'Maus Polling-Rate Tester (Hz)',
      description: 'Messen Sie die echte USB-Abfragerate Ihrer Gaming-Maus (125 Hz bis 8000 Hz) per Pointer Events direkt im Browser.',
      quickAnswer: 'Misst die reale Melderate Ihrer Maus in Hertz uber koaleszierte Pointer-Events, um 1000 Hz, 4000 Hz oder 8000 Hz zu prufen.',
      howTo: [
        { name: 'Maus schnell kreisen lassen', text: 'Bewegen Sie den Zeiger gleichmassig im Testfeld.' },
        { name: 'Durchschnitts- und Spitzen-Hz lesen', text: 'Prufen Sie, ob der gewahlte USB-Polling-Modus aktiv ist.' },
      ],
    },
    fr: {
      name: 'Test Taux de Sondage Souris (Hz)',
      description: 'Mesurez le polling rate reel en Hz de votre souris gaming (125 Hz a 8000 Hz) via Pointer Events dans votre navigateur.',
      quickAnswer: 'Calcule la frequence reelle de rapport USB en Hz de votre souris a l aide des evenements coalesces haute frequence.',
      howTo: [
        { name: 'Faites des cercles rapides', text: 'Deplacez la souris sans pause dans la zone de test.' },
        { name: 'Lisez la moyenne et le pic Hz', text: 'Verifiez les modes 1000 Hz, 4000 Hz ou 8000 Hz.' },
      ],
    },
    ja: {
      name: 'マウスポーリングレート計測 (Hz)',
      description: 'ゲーミングマウスの実ポーリングレート(125Hz〜8000Hz)をブラウザの高精度Pointer Eventsでリアルタイム計測します。',
      quickAnswer: 'getCoalescedEventsを用いてマウスレポート間隔から実ポーリングレート(Hz)と安定性をローカル計測します。',
      howTo: [
        { name: '測定エリア内で円を描くように動かす', text: '素早く連続してカーソルを動かしてください。' },
        { name: '平均Hzと最大Hzを確認', text: '1000Hz・4000Hz・8000Hz設定が反映されているか確認します。' },
      ],
    },
    ko: {
      name: '마우스 폴링레이트 측정기 (Hz)',
      description: '게이밍 마우스의 실제 USB 폴링레이트(125Hz~8000Hz)를 브라우저 Pointer Events로 실시간 측정하세요.',
      quickAnswer: '고주파 Pointer Events를 분석해 마우스의 실시간 보고 주사율(Hz)과 1000Hz/4000Hz/8000Hz 안정성을 로컬 측정합니다.',
      howTo: [
        { name: '측정 영역에서 원을 그리며 이동', text: '커서를 멈추지 않고 빠르게 원형으로 움직이세요.' },
        { name: '평균 및 최대 Hz 수치 확인', text: '설정한 폴링레이트가 정상 출력되는지 확인합니다.' },
      ],
    },
  },
};
