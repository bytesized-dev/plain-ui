/* Each icon's drawing by name, for the library page. A new icon gets a line here and in lib/icons.ts. */
import type { ComponentType } from "react";

import { AccessibilityIcon } from "@/components/icons/accessibility";
import { ActivityIcon } from "@/components/icons/activity";
import { AlignCenterIcon } from "@/components/icons/align-center";
import { AlignLeftIcon } from "@/components/icons/align-left";
import { AlignRightIcon } from "@/components/icons/align-right";
import { AppWindowIcon } from "@/components/icons/app-window";
import { AppleIcon } from "@/components/icons/apple";
import { ArchiveIcon } from "@/components/icons/archive";
import { ArmchairIcon } from "@/components/icons/armchair";
import { ArrowDownIcon } from "@/components/icons/arrow-down";
import { ArrowDownRightIcon } from "@/components/icons/arrow-down-right";
import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowLeftRightIcon } from "@/components/icons/arrow-left-right";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { ArrowUpIcon } from "@/components/icons/arrow-up";
import { ArrowUpDownIcon } from "@/components/icons/arrow-up-down";
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { AtSignIcon } from "@/components/icons/at-sign";
import { AtomIcon } from "@/components/icons/atom";
import { BalloonIcon } from "@/components/icons/balloon";
import { BanknoteIcon } from "@/components/icons/banknote";
import { BarChartIcon } from "@/components/icons/bar-chart";
import { BasketballIcon } from "@/components/icons/basketball";
import { BathtubIcon } from "@/components/icons/bathtub";
import { BedIcon } from "@/components/icons/bed";
import { BellIcon } from "@/components/icons/bell";
import { BellOffIcon } from "@/components/icons/bell-off";
import { BellRingIcon } from "@/components/icons/bell-ring";
import { BlocksIcon } from "@/components/icons/blocks";
import { BoldIcon } from "@/components/icons/bold";
import { BookOpenIcon } from "@/components/icons/book-open";
import { BookmarkIcon } from "@/components/icons/bookmark";
import { BotIcon } from "@/components/icons/bot";
import { BoxIcon } from "@/components/icons/box";
import { BracesIcon } from "@/components/icons/braces";
import { BrainIcon } from "@/components/icons/brain";
import { BriefcaseIcon } from "@/components/icons/briefcase";
import { BugIcon } from "@/components/icons/bug";
import { BuildingIcon } from "@/components/icons/building";
import { BurgerIcon } from "@/components/icons/burger";
import { CakeIcon } from "@/components/icons/cake";
import { CalendarIcon } from "@/components/icons/calendar";
import { CalendarCheckIcon } from "@/components/icons/calendar-check";
import { CalendarPlusIcon } from "@/components/icons/calendar-plus";
import { CalendarXIcon } from "@/components/icons/calendar-x";
import { CameraIcon } from "@/components/icons/camera";
import { CapIcon } from "@/components/icons/cap";
import { CarIcon } from "@/components/icons/car";
import { CatIcon } from "@/components/icons/cat";
import { CertificateIcon } from "@/components/icons/certificate";
import { CheckIcon } from "@/components/icons/check";
import { CheckCheckIcon } from "@/components/icons/check-check";
import { ChefHatIcon } from "@/components/icons/chef-hat";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { ChevronsLeftIcon } from "@/components/icons/chevrons-left";
import { ChevronsRightIcon } from "@/components/icons/chevrons-right";
import { ChevronsUpDownIcon } from "@/components/icons/chevrons-up-down";
import { CircleAlertIcon } from "@/components/icons/circle-alert";
import { CircleCheckIcon } from "@/components/icons/circle-check";
import { CircleDashedIcon } from "@/components/icons/circle-dashed";
import { CircleDotIcon } from "@/components/icons/circle-dot";
import { CircleHelpIcon } from "@/components/icons/circle-help";
import { CirclePlusIcon } from "@/components/icons/circle-plus";
import { CircleXIcon } from "@/components/icons/circle-x";
import { ClipboardIcon } from "@/components/icons/clipboard";
import { ClockIcon } from "@/components/icons/clock";
import { CloudIcon } from "@/components/icons/cloud";
import { CloudAlertIcon } from "@/components/icons/cloud-alert";
import { CloudRainIcon } from "@/components/icons/cloud-rain";
import { CloudSunIcon } from "@/components/icons/cloud-sun";
import { CodeIcon } from "@/components/icons/code";
import { CoffeeIcon } from "@/components/icons/coffee";
import { CoinsIcon } from "@/components/icons/coins";
import { ColumnsIcon } from "@/components/icons/columns";
import { CommandIcon } from "@/components/icons/command";
import { ComponentIcon } from "@/components/icons/component";
import { ConfettiIcon } from "@/components/icons/confetti";
import { CopyIcon } from "@/components/icons/copy";
import { CornerDownLeftIcon } from "@/components/icons/corner-down-left";
import { CpuIcon } from "@/components/icons/cpu";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { DashboardIcon } from "@/components/icons/dashboard";
import { DatabaseIcon } from "@/components/icons/database";
import { DeskIcon } from "@/components/icons/desk";
import { DiceIcon } from "@/components/icons/dice";
import { DogIcon } from "@/components/icons/dog";
import { DollarSignIcon } from "@/components/icons/dollar-sign";
import { DoorOpenIcon } from "@/components/icons/door-open";
import { DownloadIcon } from "@/components/icons/download";
import { DrillIcon } from "@/components/icons/drill";
import { DropletIcon } from "@/components/icons/droplet";
import { DrumIcon } from "@/components/icons/drum";
import { DumbbellIcon } from "@/components/icons/dumbbell";
import { ExpandIcon } from "@/components/icons/expand";
import { ExternalLinkIcon } from "@/components/icons/external-link";
import { EyeIcon } from "@/components/icons/eye";
import { EyeOffIcon } from "@/components/icons/eye-off";
import { FileIcon } from "@/components/icons/file";
import { FileCodeIcon } from "@/components/icons/file-code";
import { FileTextIcon } from "@/components/icons/file-text";
import { FileUpIcon } from "@/components/icons/file-up";
import { FilterIcon } from "@/components/icons/filter";
import { FingerprintIcon } from "@/components/icons/fingerprint";
import { FireworksIcon } from "@/components/icons/fireworks";
import { FirstAidKitIcon } from "@/components/icons/first-aid-kit";
import { FlagIcon } from "@/components/icons/flag";
import { FlowerIcon } from "@/components/icons/flower";
import { FolderIcon } from "@/components/icons/folder";
import { FolderOpenIcon } from "@/components/icons/folder-open";
import { FolderPlusIcon } from "@/components/icons/folder-plus";
import { ForwardIcon } from "@/components/icons/forward";
import { GaugeIcon } from "@/components/icons/gauge";
import { GiftIcon } from "@/components/icons/gift";
import { GitBranchIcon } from "@/components/icons/git-branch";
import { GitCommitIcon } from "@/components/icons/git-commit";
import { GitMergeIcon } from "@/components/icons/git-merge";
import { GitPullRequestIcon } from "@/components/icons/git-pull-request";
import { GlobeIcon } from "@/components/icons/globe";
import { GraduationCapIcon } from "@/components/icons/graduation-cap";
import { GridIcon } from "@/components/icons/grid";
import { GripVerticalIcon } from "@/components/icons/grip-vertical";
import { GuitarIcon } from "@/components/icons/guitar";
import { HammerIcon } from "@/components/icons/hammer";
import { HandIcon } from "@/components/icons/hand";
import { HandbagIcon } from "@/components/icons/handbag";
import { HardDriveIcon } from "@/components/icons/hard-drive";
import { HardHatIcon } from "@/components/icons/hard-hat";
import { HashIcon } from "@/components/icons/hash";
import { HeadphonesIcon } from "@/components/icons/headphones";
import { HeartIcon } from "@/components/icons/heart";
import { HeartPulseIcon } from "@/components/icons/heart-pulse";
import { HistoryIcon } from "@/components/icons/history";
import { HomeIcon } from "@/components/icons/home";
import { HospitalIcon } from "@/components/icons/hospital";
import { IdCardIcon } from "@/components/icons/id-card";
import { ImageIcon } from "@/components/icons/image";
import { InboxIcon } from "@/components/icons/inbox";
import { InfoIcon } from "@/components/icons/info";
import { ItalicIcon } from "@/components/icons/italic";
import { KanbanIcon } from "@/components/icons/kanban";
import { KeyIcon } from "@/components/icons/key";
import { LampIcon } from "@/components/icons/lamp";
import { LandmarkIcon } from "@/components/icons/landmark";
import { LaptopIcon } from "@/components/icons/laptop";
import { LayersIcon } from "@/components/icons/layers";
import { LayoutIcon } from "@/components/icons/layout";
import { LeafIcon } from "@/components/icons/leaf";
import { LibraryIcon } from "@/components/icons/library";
import { LineChartIcon } from "@/components/icons/line-chart";
import { LinkIcon } from "@/components/icons/link";
import { ListIcon } from "@/components/icons/list";
import { ListChecksIcon } from "@/components/icons/list-checks";
import { ListOrderedIcon } from "@/components/icons/list-ordered";
import { LoaderIcon } from "@/components/icons/loader";
import { LocateIcon } from "@/components/icons/locate";
import { LockIcon } from "@/components/icons/lock";
import { LockOpenIcon } from "@/components/icons/lock-open";
import { LogInIcon } from "@/components/icons/log-in";
import { LogOutIcon } from "@/components/icons/log-out";
import { MailIcon } from "@/components/icons/mail";
import { MapIcon } from "@/components/icons/map";
import { MapPinIcon } from "@/components/icons/map-pin";
import { MaximizeIcon } from "@/components/icons/maximize";
import { MegaphoneIcon } from "@/components/icons/megaphone";
import { MenuIcon } from "@/components/icons/menu";
import { MessageIcon } from "@/components/icons/message";
import { MessageTextIcon } from "@/components/icons/message-text";
import { MicIcon } from "@/components/icons/mic";
import { MinimizeIcon } from "@/components/icons/minimize";
import { MinusIcon } from "@/components/icons/minus";
import { MonitorIcon } from "@/components/icons/monitor";
import { MoonIcon } from "@/components/icons/moon";
import { MoreIcon } from "@/components/icons/more";
import { MoveHorizontalIcon } from "@/components/icons/move-horizontal";
import { MusicIcon } from "@/components/icons/music";
import { NavigationIcon } from "@/components/icons/navigation";
import { PackageIcon } from "@/components/icons/package";
import { PackageCheckIcon } from "@/components/icons/package-check";
import { PaintRollerIcon } from "@/components/icons/paint-roller";
import { PaletteIcon } from "@/components/icons/palette";
import { PanelLeftIcon } from "@/components/icons/panel-left";
import { PanelRightIcon } from "@/components/icons/panel-right";
import { PaperclipIcon } from "@/components/icons/paperclip";
import { PartyHatIcon } from "@/components/icons/party-hat";
import { PartyPopperIcon } from "@/components/icons/party-popper";
import { PauseIcon } from "@/components/icons/pause";
import { PencilIcon } from "@/components/icons/pencil";
import { PercentIcon } from "@/components/icons/percent";
import { PhoneIcon } from "@/components/icons/phone";
import { PianoIcon } from "@/components/icons/piano";
import { PieChartIcon } from "@/components/icons/pie-chart";
import { PillIcon } from "@/components/icons/pill";
import { PinIcon } from "@/components/icons/pin";
import { PizzaIcon } from "@/components/icons/pizza";
import { PlaneIcon } from "@/components/icons/plane";
import { PlayIcon } from "@/components/icons/play";
import { PlugIcon } from "@/components/icons/plug";
import { PlugSparkleIcon } from "@/components/icons/plug-sparkle";
import { PlusIcon } from "@/components/icons/plus";
import { PrinterIcon } from "@/components/icons/printer";
import { PuzzleIcon } from "@/components/icons/puzzle";
import { QrCodeIcon } from "@/components/icons/qr-code";
import { QuoteIcon } from "@/components/icons/quote";
import { ReceiptIcon } from "@/components/icons/receipt";
import { RedoIcon } from "@/components/icons/redo";
import { RefreshCwIcon } from "@/components/icons/refresh-cw";
import { RefrigeratorIcon } from "@/components/icons/refrigerator";
import { RepeatIcon } from "@/components/icons/repeat";
import { ReplyIcon } from "@/components/icons/reply";
import { ReplyAllIcon } from "@/components/icons/reply-all";
import { RingIcon } from "@/components/icons/ring";
import { RocketIcon } from "@/components/icons/rocket";
import { RotateCcwIcon } from "@/components/icons/rotate-ccw";
import { RotateCwIcon } from "@/components/icons/rotate-cw";
import { RowsIcon } from "@/components/icons/rows";
import { RulerIcon } from "@/components/icons/ruler";
import { RunnerIcon } from "@/components/icons/runner";
import { SaveIcon } from "@/components/icons/save";
import { SchoolIcon } from "@/components/icons/school";
import { ScrewdriverIcon } from "@/components/icons/screwdriver";
import { SearchIcon } from "@/components/icons/search";
import { SendIcon } from "@/components/icons/send";
import { ServerIcon } from "@/components/icons/server";
import { ServiceBellIcon } from "@/components/icons/service-bell";
import { SettingsIcon } from "@/components/icons/settings";
import { ShapesIcon } from "@/components/icons/shapes";
import { ShareIcon } from "@/components/icons/share";
import { ShieldIcon } from "@/components/icons/shield";
import { ShirtIcon } from "@/components/icons/shirt";
import { ShoppingBagIcon } from "@/components/icons/shopping-bag";
import { ShoppingCartIcon } from "@/components/icons/shopping-cart";
import { ShowerIcon } from "@/components/icons/shower";
import { ShuffleIcon } from "@/components/icons/shuffle";
import { SkipBackIcon } from "@/components/icons/skip-back";
import { SkipForwardIcon } from "@/components/icons/skip-forward";
import { SlidersIcon } from "@/components/icons/sliders";
import { SmartphoneIcon } from "@/components/icons/smartphone";
import { SmileIcon } from "@/components/icons/smile";
import { SneakerIcon } from "@/components/icons/sneaker";
import { SnowflakeIcon } from "@/components/icons/snowflake";
import { SoccerBallIcon } from "@/components/icons/soccer-ball";
import { SofaIcon } from "@/components/icons/sofa";
import { SparklesIcon } from "@/components/icons/sparkles";
import { SplitIcon } from "@/components/icons/split";
import { SquareIcon } from "@/components/icons/square";
import { SquarePenIcon } from "@/components/icons/square-pen";
import { StarIcon } from "@/components/icons/star";
import { StethoscopeIcon } from "@/components/icons/stethoscope";
import { StoreIcon } from "@/components/icons/store";
import { StrikethroughIcon } from "@/components/icons/strikethrough";
import { SunIcon } from "@/components/icons/sun";
import { SunglassesIcon } from "@/components/icons/sunglasses";
import { SwatchBookIcon } from "@/components/icons/swatch-book";
import { SyringeIcon } from "@/components/icons/syringe";
import { TableIcon } from "@/components/icons/table";
import { TabletIcon } from "@/components/icons/tablet";
import { TagIcon } from "@/components/icons/tag";
import { TargetIcon } from "@/components/icons/target";
import { TeaIcon } from "@/components/icons/tea";
import { TerminalIcon } from "@/components/icons/terminal";
import { ThermometerIcon } from "@/components/icons/thermometer";
import { ThumbsDownIcon } from "@/components/icons/thumbs-down";
import { ThumbsUpIcon } from "@/components/icons/thumbs-up";
import { TicketIcon } from "@/components/icons/ticket";
import { ToolboxIcon } from "@/components/icons/toolbox";
import { TrashIcon } from "@/components/icons/trash";
import { TreeIcon } from "@/components/icons/tree";
import { TrendingDownIcon } from "@/components/icons/trending-down";
import { TrendingUpIcon } from "@/components/icons/trending-up";
import { TriangleAlertIcon } from "@/components/icons/triangle-alert";
import { TrophyIcon } from "@/components/icons/trophy";
import { TruckIcon } from "@/components/icons/truck";
import { TypeIcon } from "@/components/icons/type";
import { UmbrellaIcon } from "@/components/icons/umbrella";
import { UnderlineIcon } from "@/components/icons/underline";
import { UndoIcon } from "@/components/icons/undo";
import { UploadIcon } from "@/components/icons/upload";
import { UserIcon } from "@/components/icons/user";
import { UserMinusIcon } from "@/components/icons/user-minus";
import { UserPlusIcon } from "@/components/icons/user-plus";
import { UsersIcon } from "@/components/icons/users";
import { UtensilsIcon } from "@/components/icons/utensils";
import { VariableIcon } from "@/components/icons/variable";
import { VideoIcon } from "@/components/icons/video";
import { VinylIcon } from "@/components/icons/vinyl";
import { VolumeIcon } from "@/components/icons/volume";
import { VolumeOffIcon } from "@/components/icons/volume-off";
import { WalletIcon } from "@/components/icons/wallet";
import { WashingMachineIcon } from "@/components/icons/washing-machine";
import { WebhookIcon } from "@/components/icons/webhook";
import { WifiIcon } from "@/components/icons/wifi";
import { WineIcon } from "@/components/icons/wine";
import { WrenchIcon } from "@/components/icons/wrench";
import { XIcon } from "@/components/icons/x";
import { ZapIcon } from "@/components/icons/zap";
import { ZoomInIcon } from "@/components/icons/zoom-in";
import { ZoomOutIcon } from "@/components/icons/zoom-out";
import type { IconProps } from "@/components/icons/icon";
import type { IconName } from "@/lib/icons";

export const DRAWINGS: Record<IconName, ComponentType<IconProps>> = {
  accessibility: AccessibilityIcon,
  activity: ActivityIcon,
  "align-center": AlignCenterIcon,
  "align-left": AlignLeftIcon,
  "align-right": AlignRightIcon,
  "app-window": AppWindowIcon,
  apple: AppleIcon,
  archive: ArchiveIcon,
  armchair: ArmchairIcon,
  "arrow-down": ArrowDownIcon,
  "arrow-down-right": ArrowDownRightIcon,
  "arrow-left": ArrowLeftIcon,
  "arrow-left-right": ArrowLeftRightIcon,
  "arrow-right": ArrowRightIcon,
  "arrow-up": ArrowUpIcon,
  "arrow-up-down": ArrowUpDownIcon,
  "arrow-up-right": ArrowUpRightIcon,
  "at-sign": AtSignIcon,
  atom: AtomIcon,
  balloon: BalloonIcon,
  banknote: BanknoteIcon,
  "bar-chart": BarChartIcon,
  basketball: BasketballIcon,
  bathtub: BathtubIcon,
  bed: BedIcon,
  bell: BellIcon,
  "bell-off": BellOffIcon,
  "bell-ring": BellRingIcon,
  blocks: BlocksIcon,
  bold: BoldIcon,
  "book-open": BookOpenIcon,
  bookmark: BookmarkIcon,
  bot: BotIcon,
  box: BoxIcon,
  braces: BracesIcon,
  brain: BrainIcon,
  briefcase: BriefcaseIcon,
  bug: BugIcon,
  building: BuildingIcon,
  burger: BurgerIcon,
  cake: CakeIcon,
  calendar: CalendarIcon,
  "calendar-check": CalendarCheckIcon,
  "calendar-plus": CalendarPlusIcon,
  "calendar-x": CalendarXIcon,
  camera: CameraIcon,
  cap: CapIcon,
  car: CarIcon,
  cat: CatIcon,
  certificate: CertificateIcon,
  check: CheckIcon,
  "check-check": CheckCheckIcon,
  "chef-hat": ChefHatIcon,
  "chevron-down": ChevronDownIcon,
  "chevron-left": ChevronLeftIcon,
  "chevron-right": ChevronRightIcon,
  "chevron-up": ChevronUpIcon,
  "chevrons-left": ChevronsLeftIcon,
  "chevrons-right": ChevronsRightIcon,
  "chevrons-up-down": ChevronsUpDownIcon,
  "circle-alert": CircleAlertIcon,
  "circle-check": CircleCheckIcon,
  "circle-dashed": CircleDashedIcon,
  "circle-dot": CircleDotIcon,
  "circle-help": CircleHelpIcon,
  "circle-plus": CirclePlusIcon,
  "circle-x": CircleXIcon,
  clipboard: ClipboardIcon,
  clock: ClockIcon,
  cloud: CloudIcon,
  "cloud-alert": CloudAlertIcon,
  "cloud-rain": CloudRainIcon,
  "cloud-sun": CloudSunIcon,
  code: CodeIcon,
  coffee: CoffeeIcon,
  coins: CoinsIcon,
  columns: ColumnsIcon,
  command: CommandIcon,
  component: ComponentIcon,
  confetti: ConfettiIcon,
  copy: CopyIcon,
  "corner-down-left": CornerDownLeftIcon,
  cpu: CpuIcon,
  "credit-card": CreditCardIcon,
  dashboard: DashboardIcon,
  database: DatabaseIcon,
  desk: DeskIcon,
  dice: DiceIcon,
  dog: DogIcon,
  "dollar-sign": DollarSignIcon,
  "door-open": DoorOpenIcon,
  download: DownloadIcon,
  drill: DrillIcon,
  droplet: DropletIcon,
  drum: DrumIcon,
  dumbbell: DumbbellIcon,
  expand: ExpandIcon,
  "external-link": ExternalLinkIcon,
  eye: EyeIcon,
  "eye-off": EyeOffIcon,
  file: FileIcon,
  "file-code": FileCodeIcon,
  "file-text": FileTextIcon,
  "file-up": FileUpIcon,
  filter: FilterIcon,
  fingerprint: FingerprintIcon,
  fireworks: FireworksIcon,
  "first-aid-kit": FirstAidKitIcon,
  flag: FlagIcon,
  flower: FlowerIcon,
  folder: FolderIcon,
  "folder-open": FolderOpenIcon,
  "folder-plus": FolderPlusIcon,
  forward: ForwardIcon,
  gauge: GaugeIcon,
  gift: GiftIcon,
  "git-branch": GitBranchIcon,
  "git-commit": GitCommitIcon,
  "git-merge": GitMergeIcon,
  "git-pull-request": GitPullRequestIcon,
  globe: GlobeIcon,
  "graduation-cap": GraduationCapIcon,
  grid: GridIcon,
  "grip-vertical": GripVerticalIcon,
  guitar: GuitarIcon,
  hammer: HammerIcon,
  hand: HandIcon,
  handbag: HandbagIcon,
  "hard-drive": HardDriveIcon,
  "hard-hat": HardHatIcon,
  hash: HashIcon,
  headphones: HeadphonesIcon,
  heart: HeartIcon,
  "heart-pulse": HeartPulseIcon,
  history: HistoryIcon,
  home: HomeIcon,
  hospital: HospitalIcon,
  "id-card": IdCardIcon,
  image: ImageIcon,
  inbox: InboxIcon,
  info: InfoIcon,
  italic: ItalicIcon,
  kanban: KanbanIcon,
  key: KeyIcon,
  lamp: LampIcon,
  landmark: LandmarkIcon,
  laptop: LaptopIcon,
  layers: LayersIcon,
  layout: LayoutIcon,
  leaf: LeafIcon,
  library: LibraryIcon,
  "line-chart": LineChartIcon,
  link: LinkIcon,
  list: ListIcon,
  "list-checks": ListChecksIcon,
  "list-ordered": ListOrderedIcon,
  loader: LoaderIcon,
  locate: LocateIcon,
  lock: LockIcon,
  "lock-open": LockOpenIcon,
  "log-in": LogInIcon,
  "log-out": LogOutIcon,
  mail: MailIcon,
  map: MapIcon,
  "map-pin": MapPinIcon,
  maximize: MaximizeIcon,
  megaphone: MegaphoneIcon,
  menu: MenuIcon,
  message: MessageIcon,
  "message-text": MessageTextIcon,
  mic: MicIcon,
  minimize: MinimizeIcon,
  minus: MinusIcon,
  monitor: MonitorIcon,
  moon: MoonIcon,
  more: MoreIcon,
  "move-horizontal": MoveHorizontalIcon,
  music: MusicIcon,
  navigation: NavigationIcon,
  package: PackageIcon,
  "package-check": PackageCheckIcon,
  "paint-roller": PaintRollerIcon,
  palette: PaletteIcon,
  "panel-left": PanelLeftIcon,
  "panel-right": PanelRightIcon,
  paperclip: PaperclipIcon,
  "party-hat": PartyHatIcon,
  "party-popper": PartyPopperIcon,
  pause: PauseIcon,
  pencil: PencilIcon,
  percent: PercentIcon,
  phone: PhoneIcon,
  piano: PianoIcon,
  "pie-chart": PieChartIcon,
  pill: PillIcon,
  pin: PinIcon,
  pizza: PizzaIcon,
  plane: PlaneIcon,
  play: PlayIcon,
  plug: PlugIcon,
  "plug-sparkle": PlugSparkleIcon,
  plus: PlusIcon,
  printer: PrinterIcon,
  puzzle: PuzzleIcon,
  "qr-code": QrCodeIcon,
  quote: QuoteIcon,
  receipt: ReceiptIcon,
  redo: RedoIcon,
  "refresh-cw": RefreshCwIcon,
  refrigerator: RefrigeratorIcon,
  repeat: RepeatIcon,
  reply: ReplyIcon,
  "reply-all": ReplyAllIcon,
  ring: RingIcon,
  rocket: RocketIcon,
  "rotate-ccw": RotateCcwIcon,
  "rotate-cw": RotateCwIcon,
  rows: RowsIcon,
  ruler: RulerIcon,
  runner: RunnerIcon,
  save: SaveIcon,
  school: SchoolIcon,
  screwdriver: ScrewdriverIcon,
  search: SearchIcon,
  send: SendIcon,
  server: ServerIcon,
  "service-bell": ServiceBellIcon,
  settings: SettingsIcon,
  shapes: ShapesIcon,
  share: ShareIcon,
  shield: ShieldIcon,
  shirt: ShirtIcon,
  "shopping-bag": ShoppingBagIcon,
  "shopping-cart": ShoppingCartIcon,
  shower: ShowerIcon,
  shuffle: ShuffleIcon,
  "skip-back": SkipBackIcon,
  "skip-forward": SkipForwardIcon,
  sliders: SlidersIcon,
  smartphone: SmartphoneIcon,
  smile: SmileIcon,
  sneaker: SneakerIcon,
  snowflake: SnowflakeIcon,
  "soccer-ball": SoccerBallIcon,
  sofa: SofaIcon,
  sparkles: SparklesIcon,
  split: SplitIcon,
  square: SquareIcon,
  "square-pen": SquarePenIcon,
  star: StarIcon,
  stethoscope: StethoscopeIcon,
  store: StoreIcon,
  strikethrough: StrikethroughIcon,
  sun: SunIcon,
  sunglasses: SunglassesIcon,
  "swatch-book": SwatchBookIcon,
  syringe: SyringeIcon,
  table: TableIcon,
  tablet: TabletIcon,
  tag: TagIcon,
  target: TargetIcon,
  tea: TeaIcon,
  terminal: TerminalIcon,
  thermometer: ThermometerIcon,
  "thumbs-down": ThumbsDownIcon,
  "thumbs-up": ThumbsUpIcon,
  ticket: TicketIcon,
  toolbox: ToolboxIcon,
  trash: TrashIcon,
  tree: TreeIcon,
  "trending-down": TrendingDownIcon,
  "trending-up": TrendingUpIcon,
  "triangle-alert": TriangleAlertIcon,
  trophy: TrophyIcon,
  truck: TruckIcon,
  type: TypeIcon,
  umbrella: UmbrellaIcon,
  underline: UnderlineIcon,
  undo: UndoIcon,
  upload: UploadIcon,
  user: UserIcon,
  "user-minus": UserMinusIcon,
  "user-plus": UserPlusIcon,
  users: UsersIcon,
  utensils: UtensilsIcon,
  variable: VariableIcon,
  video: VideoIcon,
  vinyl: VinylIcon,
  volume: VolumeIcon,
  "volume-off": VolumeOffIcon,
  wallet: WalletIcon,
  "washing-machine": WashingMachineIcon,
  webhook: WebhookIcon,
  wifi: WifiIcon,
  wine: WineIcon,
  wrench: WrenchIcon,
  x: XIcon,
  zap: ZapIcon,
  "zoom-in": ZoomInIcon,
  "zoom-out": ZoomOutIcon,
};
