// 英国版の固定データ。座標は目安（公式データとの照合前）
window.UK = {
  lines: {
    bakerloo:['Bakerloo','ベーカールー線','#b26300'], central:['Central','セントラル線','#dc241f'], circle:['Circle','サークル線','#ffc80a'],
    district:['District','ディストリクト線','#007d32'], 'hammersmith-city':['Hammersmith & City','ハマースミス＆シティ線','#f589a6'],
    jubilee:['Jubilee','ジュビリー線','#838d93'], metropolitan:['Metropolitan','メトロポリタン線','#9b0058'], northern:['Northern','ノーザン線','#000000'],
    piccadilly:['Piccadilly','ピカデリー線','#0019a8'], victoria:['Victoria','ヴィクトリア線','#039be5'], 'waterloo-city':['Waterloo & City','ウォータールー＆シティ線','#76d0bd'],
    elizabeth:['Elizabeth','エリザベス線','#60399e'], dlr:['DLR','ドックランズ・ライト・レイルウェイ','#00afad'],
    liberty:['Liberty','リバティ線','#5d6061'], lioness:['Lioness','ライオネス線','#faa61a'], mildmay:['Mildmay','マイルドメイ線','#0077ad'],
    suffragette:['Suffragette','サフラジェット線','#5bbd72'], weaver:['Weaver','ウィーバー線','#823a62'], windrush:['Windrush','ウィンドラッシュ線','#ed1b00']
  },
  // TfL の運行状況のことば → 日本語
  status: {
    'Good Service':'平常運転','Minor Delays':'小さな遅れ','Severe Delays':'大幅な遅れ','Part Closure':'一部区間で運休','Planned Closure':'計画運休',
    'Part Suspended':'一部区間で運転見合わせ','Suspended':'運転見合わせ','Service Closed':'本日の運行は終了','Closed':'運行終了','Reduced Service':'本数を減らして運転',
    'Bus Service':'代行バス','Special Service':'特別ダイヤ','Diverted':'迂回運転','Not Running':'運行なし','No Service':'運行なし','Issues Reported':'トラブルあり',
    'Exit Only':'出口専用','Change of frequency':'運転間隔を変更','Information':'お知らせ','No Issues':'平常運転'
  },
  airports: [
    ['Heathrow','ヒースロー',51.4700,-0.4543],['Gatwick','ガトウィック',51.1537,-0.1821],['London City','シティ',51.5053,0.0553],
    ['Stansted','スタンステッド',51.8850,0.2350],['Luton','ルートン',51.8747,-0.3683]
  ],
  london: [
    ['Big Ben','ビッグ・ベン（時計塔）',51.5007,-0.1246],['Tower Bridge','タワー・ブリッジ',51.5055,-0.0754],["St Paul's Cathedral",'セント・ポール大聖堂',51.5138,-0.0984],
    ['British Museum','大英博物館',51.5194,-0.1270],['Buckingham Palace','バッキンガム宮殿',51.5014,-0.1419],['Hyde Park','ハイド・パーク',51.5073,-0.1657],
    ['Royal Observatory, Greenwich','グリニッジ天文台（経度0度）',51.4769,-0.0005],['Piccadilly Circus','ピカデリー・サーカス',51.5101,-0.1340],
    ['Embassy of Japan','在英国日本国大使館',51.5054,-0.1431],['Paddington','パディントン駅（コッツウォルズ方面）',51.5154,-0.1755],
    ["King's Cross / St Pancras",'キングス・クロス／セント・パンクラス駅',51.5308,-0.1238],['Kew Gardens','キュー・ガーデン（王立植物園）',51.4787,-0.2956]
  ],
  // 英名, 日本語名, 緯度, 経度, 説明, 行き方
  cotswolds: [
    ['Moreton-in-Marsh','モートン・イン・マーシュ',51.990,-1.703,'北部の玄関口になる市場町。','Paddington駅から直通列車で約1時間35分。'],
    ['Stow-on-the-Wold','ストウ・オン・ザ・ウォルド',51.930,-1.723,'丘の上の市場町。骨董品店が多い。','Moreton-in-Marsh駅から801バス。'],
    ['Bourton-on-the-Water','ボートン・オン・ザ・ウォーター',51.885,-1.758,'川に低い石橋がかかる、人気の村。','Moreton-in-Marsh駅から801バス。'],
    ['Lower Slaughter','ロウアー・スローター',51.901,-1.763,'小川沿いに石造りの家が並ぶ静かな村。','801バスの分かれ道から歩く。'],
    ['Chipping Campden','チッピング・カムデン',52.050,-1.780,'羊毛の取引で栄えた町。大通りの家並みが見どころ。','Moreton-in-Marsh駅からバス（系統は公式で確認）。'],
    ['Broadway','ブロードウェイ',52.036,-1.857,'広い大通りの村。丘の上に塔がある。','バスかタクシー（公式で確認）。'],
    ['Bibury','バイブリー',51.759,-1.835,'石造りの家が連なる Arlington Row で有名。','Bourton-on-the-Water か Cirencester から855バス。'],
    ['Burford','バーフォード',51.808,-1.636,'川へ下る坂の大通りが美しい町。','バス（公式で確認）。'],
    ['Cirencester','サイレンセスター',51.718,-1.968,'ローマ時代からの町。南部の拠点。','Kemble駅が最寄り。855バスも通る。'],
    ['Castle Combe','カッスル・クーム',51.493,-2.229,'南の端にある小さな村。ほかの村からは離れている。','クルマかタクシー向き。']
  ],
  bus: 'https://www.cotswolds.com/plan/getting-to-the-cotswolds/getting-to-the-cotswolds-by-train-and-bus/',
  rail: 'https://www.nationalrail.co.uk/',
  // 空港コード → 日本語（無い空港は、航路データの英語の都市名を出す）
  iata: {LHR:'ヒースロー',LGW:'ガトウィック',LCY:'ロンドン・シティ',STN:'スタンステッド',LTN:'ルートン',SEN:'サウスエンド',MAN:'マンチェスター',EDI:'エディンバラ',GLA:'グラスゴー',BHX:'バーミンガム',BRS:'ブリストル',NCL:'ニューカッスル',LPL:'リバプール',LBA:'リーズ',ABZ:'アバディーン',INV:'インバネス',BFS:'ベルファスト',BHD:'ベルファスト・シティ',CWL:'カーディフ',JER:'ジャージー',GCI:'ガーンジー',IOM:'マン島',DUB:'ダブリン',ORK:'コーク',SNN:'シャノン',
    HND:'羽田',NRT:'成田',KIX:'関西',CDG:'パリ',ORY:'パリ・オルリー',AMS:'アムステルダム',FRA:'フランクフルト',MUC:'ミュンヘン',BER:'ベルリン',HAM:'ハンブルク',DUS:'デュッセルドルフ',CGN:'ケルン',STR:'シュトゥットガルト',ZRH:'チューリッヒ',GVA:'ジュネーブ',BSL:'バーゼル',VIE:'ウィーン',BRU:'ブリュッセル',LUX:'ルクセンブルク',CPH:'コペンハーゲン',ARN:'ストックホルム',GOT:'ヨーテボリ',OSL:'オスロ',BGO:'ベルゲン',HEL:'ヘルシンキ',KEF:'レイキャビク',
    MAD:'マドリード',BCN:'バルセロナ',AGP:'マラガ',ALC:'アリカンテ',PMI:'パルマ・デ・マヨルカ',IBZ:'イビサ',TFS:'テネリフェ',LPA:'グラン・カナリア',ACE:'ランサローテ',LIS:'リスボン',OPO:'ポルト',FAO:'ファロ',FNC:'マデイラ',NCE:'ニース',MRS:'マルセイユ',LYS:'リヨン',TLS:'トゥールーズ',BOD:'ボルドー',FCO:'ローマ',CIA:'ローマ・チャンピーノ',MXP:'ミラノ',LIN:'ミラノ・リナーテ',BGY:'ベルガモ',VCE:'ベネチア',BLQ:'ボローニャ',PSA:'ピサ',FLR:'フィレンツェ',NAP:'ナポリ',CTA:'カターニア',TRN:'トリノ',MLA:'マルタ',
    ATH:'アテネ',SKG:'テッサロニキ',LCA:'ラルナカ',PFO:'パフォス',IST:'イスタンブール',SAW:'イスタンブール',AYT:'アンタルヤ',PRG:'プラハ',BUD:'ブダペスト',WAW:'ワルシャワ',KRK:'クラクフ',GDN:'グダニスク',OTP:'ブカレスト',SOF:'ソフィア',BEG:'ベオグラード',ZAG:'ザグレブ',DBV:'ドゥブロヴニク',RIX:'リガ',VNO:'ビリニュス',TLL:'タリン',TIA:'ティラナ',
    DXB:'ドバイ',AUH:'アブダビ',DOH:'ドーハ',BAH:'バーレーン',KWI:'クウェート',RUH:'リヤド',JED:'ジェッダ',TLV:'テルアビブ',AMM:'アンマン',CAI:'カイロ',RAK:'マラケシュ',JNB:'ヨハネスブルク',CPT:'ケープタウン',NBO:'ナイロビ',LOS:'ラゴス',ADD:'アディスアベバ',DEL:'デリー',BOM:'ムンバイ',BLR:'ベンガルール',SIN:'シンガポール',BKK:'バンコク',KUL:'クアラルンプール',HKG:'香港',ICN:'仁川',PEK:'北京',PKX:'北京大興',PVG:'上海浦東',CAN:'広州',TPE:'桃園',PER:'パース',SYD:'シドニー',
    JFK:'ニューヨーク',EWR:'ニューアーク',BOS:'ボストン',IAD:'ワシントン',PHL:'フィラデルフィア',ORD:'シカゴ',ATL:'アトランタ',MIA:'マイアミ',MCO:'オーランド',DFW:'ダラス',IAH:'ヒューストン',DEN:'デンバー',LAX:'ロサンゼルス',SFO:'サンフランシスコ',SEA:'シアトル',LAS:'ラスベガス',YYZ:'トロント',YUL:'モントリオール',YVR:'バンクーバー',MEX:'メキシコシティ',GRU:'サンパウロ'},
  types: {B738:'737-800',B38M:'737MAX8',B39M:'737MAX9',B752:'757',B763:'767-300',B772:'777-200',B77L:'777-200LR',B77W:'777-300ER',B788:'787-8',B789:'787-9',B78X:'787-10',B744:'747-400',B748:'747-8',A318:'A318',A319:'A319',A320:'A320',A20N:'A320neo',A321:'A321',A21N:'A321neo',A332:'A330-200',A333:'A330-300',A339:'A330neo',A359:'A350-900',A35K:'A350-1000',A388:'A380',BCS1:'A220-100',BCS3:'A220-300',E170:'E170',E75L:'E175',E190:'E190',E195:'E195',E290:'E190-E2',E295:'E195-E2',DH8D:'Q400',AT76:'ATR72',AT75:'ATR72',AT45:'ATR42'},
  airlines: {JAL:'日本航空',ANA:'全日空',BAW:'ブリティッシュ・エアウェイズ',SHT:'ブリティッシュ・エアウェイズ',CFE:'BAシティフライヤー',EFW:'BAユーロフライヤー',VIR:'ヴァージン・アトランティック',EZY:'イージージェット',EJU:'イージージェット',
    RYR:'ライアンエアー',RUK:'ライアンエアー',EXS:'ジェットツー',TOM:'TUI',WZZ:'ウィズエアー',WUK:'ウィズエアー',LOG:'ローガンエアー',EIN:'エアリンガス',AFR:'エールフランス',KLM:'KLM',DLH:'ルフトハンザ',EWG:'ユーロウイングス',
    SWR:'スイス',AUA:'オーストリア航空',BEL:'ブリュッセル航空',SAS:'SAS',FIN:'フィンエアー',NOZ:'ノルウェー・エアシャトル',IBE:'イベリア航空',VLG:'ブエリング',TAP:'TAPポルトガル',ITY:'ITAエアウェイズ',LOT:'LOTポーランド',THY:'ターキッシュ',
    UAE:'エミレーツ',ETD:'エティハド',QTR:'カタール航空',SVA:'サウディア',AIC:'エア・インディア',SIA:'シンガポール航空',CPA:'キャセイ',KAL:'大韓航空',CCA:'中国国際航空',CES:'中国東方航空',QFA:'カンタス',
    AAL:'アメリカン',UAL:'ユナイテッド',DAL:'デルタ',JBU:'ジェットブルー',ACA:'エア・カナダ',FDX:'フェデックス',UPS:'UPS',DHK:'DHL',BCS:'DHL',NJE:'ネットジェッツ'}
};
