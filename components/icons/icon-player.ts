type IconSound = {
  /** When something is heard first, in milliseconds after the press. */
  at: number
  /** The MP3 as text, in base64. */
  mp3: string
}

/*
 * Plays the sounds. There is one AudioContext for the whole page. It is made at
 * the first press, because a browser keeps sound off until then, and it sleeps
 * when nothing has played for a while. icon-sounds.tsx loads this file after
 * the page, so nothing here is in the first load of an app.
 */

/** Every sound, by the name an icon asks for with data-sound. Each is a file of its own, so a page gets only the ones it uses. */
const SOUNDS: Readonly<Record<string, () => Promise<IconSound>>> = {
  accessibility: () => import("./sounds/accessibility").then((file) => file.accessibilitySound),
  activity: () => import("./sounds/activity").then((file) => file.activitySound),
  "alarm-clock": () => import("./sounds/alarm-clock").then((file) => file.alarmClockSound),
  "align-center": () => import("./sounds/align-center").then((file) => file.alignCenterSound),
  "align-left": () => import("./sounds/align-left").then((file) => file.alignLeftSound),
  "align-right": () => import("./sounds/align-right").then((file) => file.alignRightSound),
  "app-window": () => import("./sounds/app-window").then((file) => file.appWindowSound),
  archive: () => import("./sounds/archive").then((file) => file.archiveSound),
  "area-chart": () => import("./sounds/area-chart").then((file) => file.areaChartSound),
  "arrow-down": () => import("./sounds/arrow-down").then((file) => file.arrowDownSound),
  "arrow-down-left": () => import("./sounds/arrow-down-left").then((file) => file.arrowDownLeftSound),
  "arrow-down-right": () => import("./sounds/arrow-down-right").then((file) => file.arrowDownRightSound),
  "arrow-left": () => import("./sounds/arrow-left").then((file) => file.arrowLeftSound),
  "arrow-left-right": () => import("./sounds/arrow-left-right").then((file) => file.arrowLeftRightSound),
  "arrow-right": () => import("./sounds/arrow-right").then((file) => file.arrowRightSound),
  "arrow-up": () => import("./sounds/arrow-up").then((file) => file.arrowUpSound),
  "arrow-up-down": () => import("./sounds/arrow-up-down").then((file) => file.arrowUpDownSound),
  "arrow-up-left": () => import("./sounds/arrow-up-left").then((file) => file.arrowUpLeftSound),
  "arrow-up-right": () => import("./sounds/arrow-up-right").then((file) => file.arrowUpRightSound),
  "at-sign": () => import("./sounds/at-sign").then((file) => file.atSignSound),
  award: () => import("./sounds/award").then((file) => file.awardSound),
  "badge-check": () => import("./sounds/badge-check").then((file) => file.badgeCheckSound),
  ban: () => import("./sounds/ban").then((file) => file.banSound),
  banknote: () => import("./sounds/banknote").then((file) => file.banknoteSound),
  "bar-chart": () => import("./sounds/bar-chart").then((file) => file.barChartSound),
  bell: () => import("./sounds/bell").then((file) => file.bellSound),
  "bell-off": () => import("./sounds/bell-off").then((file) => file.bellOffSound),
  "bell-ring": () => import("./sounds/bell-ring").then((file) => file.bellRingSound),
  blocks: () => import("./sounds/blocks").then((file) => file.blocksSound),
  bluetooth: () => import("./sounds/bluetooth").then((file) => file.bluetoothSound),
  bold: () => import("./sounds/bold").then((file) => file.boldSound),
  book: () => import("./sounds/book").then((file) => file.bookSound),
  "book-open": () => import("./sounds/book-open").then((file) => file.bookOpenSound),
  bookmark: () => import("./sounds/bookmark").then((file) => file.bookmarkSound),
  bot: () => import("./sounds/bot").then((file) => file.botSound),
  box: () => import("./sounds/box").then((file) => file.boxSound),
  braces: () => import("./sounds/braces").then((file) => file.bracesSound),
  briefcase: () => import("./sounds/briefcase").then((file) => file.briefcaseSound),
  bug: () => import("./sounds/bug").then((file) => file.bugSound),
  building: () => import("./sounds/building").then((file) => file.buildingSound),
  calculator: () => import("./sounds/calculator").then((file) => file.calculatorSound),
  calendar: () => import("./sounds/calendar").then((file) => file.calendarSound),
  "calendar-check": () => import("./sounds/calendar-check").then((file) => file.calendarCheckSound),
  "calendar-clock": () => import("./sounds/calendar-clock").then((file) => file.calendarClockSound),
  "calendar-days": () => import("./sounds/calendar-days").then((file) => file.calendarDaysSound),
  "calendar-plus": () => import("./sounds/calendar-plus").then((file) => file.calendarPlusSound),
  "calendar-x": () => import("./sounds/calendar-x").then((file) => file.calendarXSound),
  camera: () => import("./sounds/camera").then((file) => file.cameraSound),
  "camera-off": () => import("./sounds/camera-off").then((file) => file.cameraOffSound),
  car: () => import("./sounds/car").then((file) => file.carSound),
  check: () => import("./sounds/check").then((file) => file.checkSound),
  "check-check": () => import("./sounds/check-check").then((file) => file.checkCheckSound),
  "chevron-down": () => import("./sounds/chevron-down").then((file) => file.chevronDownSound),
  "chevron-left": () => import("./sounds/chevron-left").then((file) => file.chevronLeftSound),
  "chevron-right": () => import("./sounds/chevron-right").then((file) => file.chevronRightSound),
  "chevron-up": () => import("./sounds/chevron-up").then((file) => file.chevronUpSound),
  "chevrons-down": () => import("./sounds/chevrons-down").then((file) => file.chevronsDownSound),
  "chevrons-left": () => import("./sounds/chevrons-left").then((file) => file.chevronsLeftSound),
  "chevrons-right": () => import("./sounds/chevrons-right").then((file) => file.chevronsRightSound),
  "chevrons-up": () => import("./sounds/chevrons-up").then((file) => file.chevronsUpSound),
  "chevrons-up-down": () => import("./sounds/chevrons-up-down").then((file) => file.chevronsUpDownSound),
  "circle-check": () => import("./sounds/circle-check").then((file) => file.circleCheckSound),
  "circle-dashed": () => import("./sounds/circle-dashed").then((file) => file.circleDashedSound),
  "circle-dot": () => import("./sounds/circle-dot").then((file) => file.circleDotSound),
  "circle-help": () => import("./sounds/circle-help").then((file) => file.circleHelpSound),
  "circle-minus": () => import("./sounds/circle-minus").then((file) => file.circleMinusSound),
  "circle-pause": () => import("./sounds/circle-pause").then((file) => file.circlePauseSound),
  "circle-play": () => import("./sounds/circle-play").then((file) => file.circlePlaySound),
  "circle-plus": () => import("./sounds/circle-plus").then((file) => file.circlePlusSound),
  "circle-stop": () => import("./sounds/circle-stop").then((file) => file.circleStopSound),
  "circle-user": () => import("./sounds/circle-user").then((file) => file.circleUserSound),
  "circle-x": () => import("./sounds/circle-x").then((file) => file.circleXSound),
  clipboard: () => import("./sounds/clipboard").then((file) => file.clipboardSound),
  "clipboard-check": () => import("./sounds/clipboard-check").then((file) => file.clipboardCheckSound),
  clock: () => import("./sounds/clock").then((file) => file.clockSound),
  "clock-check": () => import("./sounds/clock-check").then((file) => file.clockCheckSound),
  cloud: () => import("./sounds/cloud").then((file) => file.cloudSound),
  "cloud-alert": () => import("./sounds/cloud-alert").then((file) => file.cloudAlertSound),
  "cloud-download": () => import("./sounds/cloud-download").then((file) => file.cloudDownloadSound),
  "cloud-rain": () => import("./sounds/cloud-rain").then((file) => file.cloudRainSound),
  "cloud-upload": () => import("./sounds/cloud-upload").then((file) => file.cloudUploadSound),
  code: () => import("./sounds/code").then((file) => file.codeSound),
  coffee: () => import("./sounds/coffee").then((file) => file.coffeeSound),
  coins: () => import("./sounds/coins").then((file) => file.coinsSound),
  columns: () => import("./sounds/columns").then((file) => file.columnsSound),
  command: () => import("./sounds/command").then((file) => file.commandSound),
  compass: () => import("./sounds/compass").then((file) => file.compassSound),
  component: () => import("./sounds/component").then((file) => file.componentSound),
  copy: () => import("./sounds/copy").then((file) => file.copySound),
  "corner-down-left": () => import("./sounds/corner-down-left").then((file) => file.cornerDownLeftSound),
  cpu: () => import("./sounds/cpu").then((file) => file.cpuSound),
  "credit-card": () => import("./sounds/credit-card").then((file) => file.creditCardSound),
  dashboard: () => import("./sounds/dashboard").then((file) => file.dashboardSound),
  database: () => import("./sounds/database").then((file) => file.databaseSound),
  "dollar-sign": () => import("./sounds/dollar-sign").then((file) => file.dollarSignSound),
  "donut-chart": () => import("./sounds/donut-chart").then((file) => file.donutChartSound),
  download: () => import("./sounds/download").then((file) => file.downloadSound),
  droplet: () => import("./sounds/droplet").then((file) => file.dropletSound),
  error: () => import("./sounds/error").then((file) => file.errorSound),
  expand: () => import("./sounds/expand").then((file) => file.expandSound),
  "external-link": () => import("./sounds/external-link").then((file) => file.externalLinkSound),
  eye: () => import("./sounds/eye").then((file) => file.eyeSound),
  "eye-off": () => import("./sounds/eye-off").then((file) => file.eyeOffSound),
  "fast-forward": () => import("./sounds/fast-forward").then((file) => file.fastForwardSound),
  file: () => import("./sounds/file").then((file) => file.fileSound),
  "file-code": () => import("./sounds/file-code").then((file) => file.fileCodeSound),
  "file-down": () => import("./sounds/file-down").then((file) => file.fileDownSound),
  "file-image": () => import("./sounds/file-image").then((file) => file.fileImageSound),
  "file-plus": () => import("./sounds/file-plus").then((file) => file.filePlusSound),
  "file-search": () => import("./sounds/file-search").then((file) => file.fileSearchSound),
  "file-text": () => import("./sounds/file-text").then((file) => file.fileTextSound),
  "file-up": () => import("./sounds/file-up").then((file) => file.fileUpSound),
  files: () => import("./sounds/files").then((file) => file.filesSound),
  filter: () => import("./sounds/filter").then((file) => file.filterSound),
  fingerprint: () => import("./sounds/fingerprint").then((file) => file.fingerprintSound),
  flag: () => import("./sounds/flag").then((file) => file.flagSound),
  folder: () => import("./sounds/folder").then((file) => file.folderSound),
  "folder-open": () => import("./sounds/folder-open").then((file) => file.folderOpenSound),
  "folder-plus": () => import("./sounds/folder-plus").then((file) => file.folderPlusSound),
  forward: () => import("./sounds/forward").then((file) => file.forwardSound),
  funnel: () => import("./sounds/funnel").then((file) => file.funnelSound),
  gauge: () => import("./sounds/gauge").then((file) => file.gaugeSound),
  gift: () => import("./sounds/gift").then((file) => file.giftSound),
  "git-branch": () => import("./sounds/git-branch").then((file) => file.gitBranchSound),
  "git-commit": () => import("./sounds/git-commit").then((file) => file.gitCommitSound),
  "git-merge": () => import("./sounds/git-merge").then((file) => file.gitMergeSound),
  "git-pull-request": () => import("./sounds/git-pull-request").then((file) => file.gitPullRequestSound),
  globe: () => import("./sounds/globe").then((file) => file.globeSound),
  "graduation-cap": () => import("./sounds/graduation-cap").then((file) => file.graduationCapSound),
  grid: () => import("./sounds/grid").then((file) => file.gridSound),
  "grip-vertical": () => import("./sounds/grip-vertical").then((file) => file.gripVerticalSound),
  hand: () => import("./sounds/hand").then((file) => file.handSound),
  "hard-drive": () => import("./sounds/hard-drive").then((file) => file.hardDriveSound),
  hash: () => import("./sounds/hash").then((file) => file.hashSound),
  heading: () => import("./sounds/heading").then((file) => file.headingSound),
  headphones: () => import("./sounds/headphones").then((file) => file.headphonesSound),
  heart: () => import("./sounds/heart").then((file) => file.heartSound),
  history: () => import("./sounds/history").then((file) => file.historySound),
  home: () => import("./sounds/home").then((file) => file.homeSound),
  hourglass: () => import("./sounds/hourglass").then((file) => file.hourglassSound),
  "id-card": () => import("./sounds/id-card").then((file) => file.idCardSound),
  image: () => import("./sounds/image").then((file) => file.imageSound),
  "image-plus": () => import("./sounds/image-plus").then((file) => file.imagePlusSound),
  images: () => import("./sounds/images").then((file) => file.imagesSound),
  inbox: () => import("./sounds/inbox").then((file) => file.inboxSound),
  info: () => import("./sounds/info").then((file) => file.infoSound),
  italic: () => import("./sounds/italic").then((file) => file.italicSound),
  kanban: () => import("./sounds/kanban").then((file) => file.kanbanSound),
  key: () => import("./sounds/key").then((file) => file.keySound),
  keyboard: () => import("./sounds/keyboard").then((file) => file.keyboardSound),
  landmark: () => import("./sounds/landmark").then((file) => file.landmarkSound),
  languages: () => import("./sounds/languages").then((file) => file.languagesSound),
  laptop: () => import("./sounds/laptop").then((file) => file.laptopSound),
  layers: () => import("./sounds/layers").then((file) => file.layersSound),
  layout: () => import("./sounds/layout").then((file) => file.layoutSound),
  lightbulb: () => import("./sounds/lightbulb").then((file) => file.lightbulbSound),
  "line-chart": () => import("./sounds/line-chart").then((file) => file.lineChartSound),
  link: () => import("./sounds/link").then((file) => file.linkSound),
  list: () => import("./sounds/list").then((file) => file.listSound),
  "list-check": () => import("./sounds/list-check").then((file) => file.listCheckSound),
  "list-checks": () => import("./sounds/list-checks").then((file) => file.listChecksSound),
  "list-filter": () => import("./sounds/list-filter").then((file) => file.listFilterSound),
  "list-ordered": () => import("./sounds/list-ordered").then((file) => file.listOrderedSound),
  loader: () => import("./sounds/loader").then((file) => file.loaderSound),
  locate: () => import("./sounds/locate").then((file) => file.locateSound),
  lock: () => import("./sounds/lock").then((file) => file.lockSound),
  "log-in": () => import("./sounds/log-in").then((file) => file.logInSound),
  "log-out": () => import("./sounds/log-out").then((file) => file.logOutSound),
  mail: () => import("./sounds/mail").then((file) => file.mailSound),
  "mail-open": () => import("./sounds/mail-open").then((file) => file.mailOpenSound),
  map: () => import("./sounds/map").then((file) => file.mapSound),
  "map-pin": () => import("./sounds/map-pin").then((file) => file.mapPinSound),
  maximize: () => import("./sounds/maximize").then((file) => file.maximizeSound),
  megaphone: () => import("./sounds/megaphone").then((file) => file.megaphoneSound),
  menu: () => import("./sounds/menu").then((file) => file.menuSound),
  message: () => import("./sounds/message").then((file) => file.messageSound),
  "message-dots": () => import("./sounds/message-dots").then((file) => file.messageDotsSound),
  "message-plus": () => import("./sounds/message-plus").then((file) => file.messagePlusSound),
  "message-text": () => import("./sounds/message-text").then((file) => file.messageTextSound),
  messages: () => import("./sounds/messages").then((file) => file.messagesSound),
  mic: () => import("./sounds/mic").then((file) => file.micSound),
  "mic-off": () => import("./sounds/mic-off").then((file) => file.micOffSound),
  minimize: () => import("./sounds/minimize").then((file) => file.minimizeSound),
  minus: () => import("./sounds/minus").then((file) => file.minusSound),
  monitor: () => import("./sounds/monitor").then((file) => file.monitorSound),
  moon: () => import("./sounds/moon").then((file) => file.moonSound),
  more: () => import("./sounds/more").then((file) => file.moreSound),
  mouse: () => import("./sounds/mouse").then((file) => file.mouseSound),
  "move-horizontal": () => import("./sounds/move-horizontal").then((file) => file.moveHorizontalSound),
  navigation: () => import("./sounds/navigation").then((file) => file.navigationSound),
  note: () => import("./sounds/note").then((file) => file.noteSound),
  package: () => import("./sounds/package").then((file) => file.packageSound),
  "package-check": () => import("./sounds/package-check").then((file) => file.packageCheckSound),
  "package-open": () => import("./sounds/package-open").then((file) => file.packageOpenSound),
  palette: () => import("./sounds/palette").then((file) => file.paletteSound),
  "panel-left": () => import("./sounds/panel-left").then((file) => file.panelLeftSound),
  "panel-right": () => import("./sounds/panel-right").then((file) => file.panelRightSound),
  paperclip: () => import("./sounds/paperclip").then((file) => file.paperclipSound),
  passkey: () => import("./sounds/passkey").then((file) => file.passkeySound),
  pause: () => import("./sounds/pause").then((file) => file.pauseSound),
  pencil: () => import("./sounds/pencil").then((file) => file.pencilSound),
  percent: () => import("./sounds/percent").then((file) => file.percentSound),
  phone: () => import("./sounds/phone").then((file) => file.phoneSound),
  "phone-off": () => import("./sounds/phone-off").then((file) => file.phoneOffSound),
  "pie-chart": () => import("./sounds/pie-chart").then((file) => file.pieChartSound),
  pin: () => import("./sounds/pin").then((file) => file.pinSound),
  plane: () => import("./sounds/plane").then((file) => file.planeSound),
  play: () => import("./sounds/play").then((file) => file.playSound),
  plug: () => import("./sounds/plug").then((file) => file.plugSound),
  "plug-sparkle": () => import("./sounds/plug-sparkle").then((file) => file.plugSparkleSound),
  plus: () => import("./sounds/plus").then((file) => file.plusSound),
  power: () => import("./sounds/power").then((file) => file.powerSound),
  printer: () => import("./sounds/printer").then((file) => file.printerSound),
  puzzle: () => import("./sounds/puzzle").then((file) => file.puzzleSound),
  "qr-code": () => import("./sounds/qr-code").then((file) => file.qrCodeSound),
  quote: () => import("./sounds/quote").then((file) => file.quoteSound),
  receipt: () => import("./sounds/receipt").then((file) => file.receiptSound),
  redo: () => import("./sounds/redo").then((file) => file.redoSound),
  "refresh-cw": () => import("./sounds/refresh-cw").then((file) => file.refreshCwSound),
  repeat: () => import("./sounds/repeat").then((file) => file.repeatSound),
  reply: () => import("./sounds/reply").then((file) => file.replySound),
  "reply-all": () => import("./sounds/reply-all").then((file) => file.replyAllSound),
  rewind: () => import("./sounds/rewind").then((file) => file.rewindSound),
  rocket: () => import("./sounds/rocket").then((file) => file.rocketSound),
  "rotate-ccw": () => import("./sounds/rotate-ccw").then((file) => file.rotateCcwSound),
  "rotate-cw": () => import("./sounds/rotate-cw").then((file) => file.rotateCwSound),
  route: () => import("./sounds/route").then((file) => file.routeSound),
  rows: () => import("./sounds/rows").then((file) => file.rowsSound),
  save: () => import("./sounds/save").then((file) => file.saveSound),
  search: () => import("./sounds/search").then((file) => file.searchSound),
  send: () => import("./sounds/send").then((file) => file.sendSound),
  server: () => import("./sounds/server").then((file) => file.serverSound),
  "service-bell": () => import("./sounds/service-bell").then((file) => file.serviceBellSound),
  settings: () => import("./sounds/settings").then((file) => file.settingsSound),
  shapes: () => import("./sounds/shapes").then((file) => file.shapesSound),
  share: () => import("./sounds/share").then((file) => file.shareSound),
  shield: () => import("./sounds/shield").then((file) => file.shieldSound),
  "shield-alert": () => import("./sounds/shield-alert").then((file) => file.shieldAlertSound),
  shirt: () => import("./sounds/shirt").then((file) => file.shirtSound),
  "shopping-bag": () => import("./sounds/shopping-bag").then((file) => file.shoppingBagSound),
  "shopping-cart": () => import("./sounds/shopping-cart").then((file) => file.shoppingCartSound),
  shuffle: () => import("./sounds/shuffle").then((file) => file.shuffleSound),
  "skip-back": () => import("./sounds/skip-back").then((file) => file.skipBackSound),
  "skip-forward": () => import("./sounds/skip-forward").then((file) => file.skipForwardSound),
  sliders: () => import("./sounds/sliders").then((file) => file.slidersSound),
  smartphone: () => import("./sounds/smartphone").then((file) => file.smartphoneSound),
  smile: () => import("./sounds/smile").then((file) => file.smileSound),
  sparkles: () => import("./sounds/sparkles").then((file) => file.sparklesSound),
  spinner: () => import("./sounds/spinner").then((file) => file.spinnerSound),
  split: () => import("./sounds/split").then((file) => file.splitSound),
  square: () => import("./sounds/square").then((file) => file.squareSound),
  "square-pen": () => import("./sounds/square-pen").then((file) => file.squarePenSound),
  star: () => import("./sounds/star").then((file) => file.starSound),
  store: () => import("./sounds/store").then((file) => file.storeSound),
  strikethrough: () => import("./sounds/strikethrough").then((file) => file.strikethroughSound),
  sun: () => import("./sounds/sun").then((file) => file.sunSound),
  "swatch-book": () => import("./sounds/swatch-book").then((file) => file.swatchBookSound),
  table: () => import("./sounds/table").then((file) => file.tableSound),
  tablet: () => import("./sounds/tablet").then((file) => file.tabletSound),
  tag: () => import("./sounds/tag").then((file) => file.tagSound),
  tags: () => import("./sounds/tags").then((file) => file.tagsSound),
  target: () => import("./sounds/target").then((file) => file.targetSound),
  terminal: () => import("./sounds/terminal").then((file) => file.terminalSound),
  "thumbs-down": () => import("./sounds/thumbs-down").then((file) => file.thumbsDownSound),
  "thumbs-up": () => import("./sounds/thumbs-up").then((file) => file.thumbsUpSound),
  ticket: () => import("./sounds/ticket").then((file) => file.ticketSound),
  timer: () => import("./sounds/timer").then((file) => file.timerSound),
  "toggle-off": () => import("./sounds/toggle-off").then((file) => file.toggleOffSound),
  "toggle-on": () => import("./sounds/toggle-on").then((file) => file.toggleOnSound),
  trash: () => import("./sounds/trash").then((file) => file.trashSound),
  "trending-down": () => import("./sounds/trending-down").then((file) => file.trendingDownSound),
  "trending-up": () => import("./sounds/trending-up").then((file) => file.trendingUpSound),
  "triangle-alert": () => import("./sounds/triangle-alert").then((file) => file.triangleAlertSound),
  trophy: () => import("./sounds/trophy").then((file) => file.trophySound),
  truck: () => import("./sounds/truck").then((file) => file.truckSound),
  type: () => import("./sounds/type").then((file) => file.typeSound),
  underline: () => import("./sounds/underline").then((file) => file.underlineSound),
  undo: () => import("./sounds/undo").then((file) => file.undoSound),
  unlock: () => import("./sounds/unlock").then((file) => file.unlockSound),
  upload: () => import("./sounds/upload").then((file) => file.uploadSound),
  user: () => import("./sounds/user").then((file) => file.userSound),
  "user-check": () => import("./sounds/user-check").then((file) => file.userCheckSound),
  "user-minus": () => import("./sounds/user-minus").then((file) => file.userMinusSound),
  "user-plus": () => import("./sounds/user-plus").then((file) => file.userPlusSound),
  "user-x": () => import("./sounds/user-x").then((file) => file.userXSound),
  users: () => import("./sounds/users").then((file) => file.usersSound),
  variable: () => import("./sounds/variable").then((file) => file.variableSound),
  video: () => import("./sounds/video").then((file) => file.videoSound),
  "video-off": () => import("./sounds/video-off").then((file) => file.videoOffSound),
  volume: () => import("./sounds/volume").then((file) => file.volumeSound),
  "volume-off": () => import("./sounds/volume-off").then((file) => file.volumeOffSound),
  wallet: () => import("./sounds/wallet").then((file) => file.walletSound),
  webcam: () => import("./sounds/webcam").then((file) => file.webcamSound),
  webhook: () => import("./sounds/webhook").then((file) => file.webhookSound),
  wifi: () => import("./sounds/wifi").then((file) => file.wifiSound),
  "wifi-off": () => import("./sounds/wifi-off").then((file) => file.wifiOffSound),
  x: () => import("./sounds/x").then((file) => file.xSound),
  zap: () => import("./sounds/zap").then((file) => file.zapSound),
  "zoom-in": () => import("./sounds/zoom-in").then((file) => file.zoomInSound),
  "zoom-out": () => import("./sounds/zoom-out").then((file) => file.zoomOutSound),
}

/* More than this at once is a heap of noise. The oldest makes room. */
const VOICES = 3
/* The same sound again within this many milliseconds is one press that came twice. */
const TWICE = 60
/* A browser that is this slow to wake up, in milliseconds, has missed the press. Silence is better than a late sound. */
const LATE = 1000
/* After this long without a sound the context goes to sleep. */
const IDLE = 15_000
/* The files are soft, so that three of them fit. This is what full volume does to them. */
const FULL = 2.4

type Voice = { name: string; source: AudioBufferSourceNode; gain: GainNode }
/** `first` is when something is heard first, and `skip` how much silence the browser added in front of it, both in seconds. */
type Ready = { buffer: AudioBuffer; first: number; skip: number }

const made = new Map<string, Promise<Ready>>()
const lastPlayed = new Map<string, number>()
let voices: Voice[] = []
let context: AudioContext | undefined
let master: GainNode | undefined
let volume = 0.7
let idle: ReturnType<typeof setTimeout> | undefined
let quiet = 0

/** Whether this browser can play sound at all. False on a server. */
const canPlay = () => typeof AudioContext !== "undefined" && typeof OfflineAudioContext !== "undefined"

/* The ear hears steps of a volume as even when it is squared. */
const levelOf = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) ** 2 * FULL : 0)

/** The one context of the page. Three loud sounds together bend softly at the top, so they never clip. */
function wake() {
  if (!context) {
    context = new AudioContext({ latencyHint: "interactive" })
    master = new GainNode(context, { gain: levelOf(volume) })
    const curve = Float32Array.from({ length: 1025 }, (_, i) => {
      const x = i / 512 - 1
      const over = Math.abs(x) - 0.6
      return over > 0 ? Math.sign(x) * (0.6 + 0.35 * Math.tanh(over / 0.35)) : x
    })
    master.connect(new WaveShaperNode(context, { curve })).connect(context.destination)
  }
  return context
}

function setVolume(value: number) {
  volume = value
  if (context && master) master.gain.setTargetAtTime(levelOf(value), context.currentTime, 0.015)
}

/** When something is heard first, in seconds. */
function firstIn(buffer: AudioBuffer) {
  const ears = Array.from({ length: buffer.numberOfChannels }, (_, ear) => buffer.getChannelData(ear))
  const loudest = ears.reduce((most, ear) => ear.reduce((peak, x) => Math.max(peak, Math.abs(x)), most), 0)
  const at = ears[0].findIndex((_, i) => ears.some((ear) => Math.abs(ear[i]) > loudest / 10))
  return Math.max(0, at) / buffer.sampleRate
}

async function read(name: string, file: string | undefined): Promise<Ready> {
  /* Reading a file is no sound, so it needs no press. */
  const reader = new OfflineAudioContext(2, 1, 44100)
  if (file) {
    const answer = await fetch(file)
    if (!answer.ok) throw new Error(`No sound at ${file}`)
    const buffer = await reader.decodeAudioData(await answer.arrayBuffer())
    return { buffer, first: firstIn(buffer), skip: 0 }
  }
  const { at, mp3 } = await SOUNDS[name]()
  const buffer = await reader.decodeAudioData(Uint8Array.from(atob(mp3), (letter) => letter.charCodeAt(0)).buffer)
  const first = firstIn(buffer)
  /* Safari leaves the empty start of an MP3 in, which is 25 milliseconds. */
  return { buffer, first, skip: first - at / 1000 }
}

/** Gets a sound ready, so a press plays it at once. `file` is the address of one of your own. */
function prepare(name: string, file?: string) {
  if (!canPlay() || (!file && !Object.hasOwn(SOUNDS, name))) return
  const key = file ?? name
  let one = made.get(key)
  if (!one) {
    one = read(name, file)
    /* A long visit to the icon gallery must not keep every decoded MP3 in memory. */
    if (made.size >= 32) made.delete(made.keys().next().value!)
    made.set(key, one)
    /* A sound that can't be read is tried again the next time. */
    one.catch(() => {
      if (made.get(key) === one) made.delete(key)
    })
  }
  return one
}

function stop(voice: Voice) {
  if (!context) return
  voice.gain.gain.setTargetAtTime(0, context.currentTime, 0.008)
  voice.source.stop(context.currentTime + 0.06)
  voices = voices.filter((one) => one !== voice)
}

/** Fades out all that plays, and what was about to. */
function hush() {
  quiet++
  voices.forEach(stop)
}

function rest() {
  clearTimeout(idle)
  idle = setTimeout(() => {
    if (!voices.length) void context?.suspend().catch(() => {})
  }, IDLE)
}

/** Call it from a press. With `still` nothing moves, so the sound starts at once. True when it plays. */
async function play(name: string, { file, still = false }: { file?: string; still?: boolean } = {}) {
  const asked = performance.now()
  const ready = prepare(name, file)
  if (!ready || asked - (lastPlayed.get(name) ?? -TWICE) < TWICE) return false
  lastPlayed.set(name, asked)
  const round = quiet
  try {
    const now = wake()
    /* It must not go to sleep while this one is still being read. */
    clearTimeout(idle)
    /* Asked for before anything is awaited, or Safari does not see it as part of the press. */
    const awake = now.state === "running" ? undefined : now.resume()
    const [{ buffer, first, skip }] = await Promise.all([ready, awake])
    if (round !== quiet || performance.now() - asked > LATE) {
      rest()
      return false
    }
    voices.filter((voice) => voice.name === name).forEach(stop)
    while (voices.length >= VOICES) stop(voices[0])

    const source = new AudioBufferSourceNode(now, { buffer })
    const gain = new GainNode(now)
    source.connect(gain).connect(master!)
    /* Waking up and the way to the ear take a moment. It starts that much further on, so it meets the motion. */
    const late = (performance.now() - asked) / 1000 + (now.outputLatency || now.baseLatency || 0)
    const from = still ? first : late + skip
    source.start(now.currentTime + Math.max(0, -from), Math.min(Math.max(0, from), first))
    const voice = { name, source, gain }
    voices.push(voice)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      voices = voices.filter((other) => other !== voice)
      if (!voices.length) rest()
    }
    return true
  } catch {
    /* No way to play sound here. The press itself has worked. */
    rest()
    return false
  }
}

export { SOUNDS, hush, play, prepare, setVolume }
export type { IconSound }
