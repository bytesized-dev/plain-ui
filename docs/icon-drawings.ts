/* Each icon's drawing by name, for the library page. A new icon gets a line here and in lib/icons.ts. */
import type { ComponentType } from "react";

import { AlarmClockIcon } from "@/components/icons/alarm-clock";
import { AlignCenterIcon } from "@/components/icons/align-center";
import { AlignLeftIcon } from "@/components/icons/align-left";
import { AlignRightIcon } from "@/components/icons/align-right";
import { AppWindowIcon } from "@/components/icons/app-window";
import { ArchiveIcon } from "@/components/icons/archive";
import { ArrowDownIcon } from "@/components/icons/arrow-down";
import { ArrowDownLeftIcon } from "@/components/icons/arrow-down-left";
import { ArrowDownRightIcon } from "@/components/icons/arrow-down-right";
import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { ArrowUpIcon } from "@/components/icons/arrow-up";
import { ArrowUpDownIcon } from "@/components/icons/arrow-up-down";
import { ArrowUpLeftIcon } from "@/components/icons/arrow-up-left";
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { AtSignIcon } from "@/components/icons/at-sign";
import { AwardIcon } from "@/components/icons/award";
import { BadgeCheckIcon } from "@/components/icons/badge-check";
import { BanIcon } from "@/components/icons/ban";
import { BanknoteIcon } from "@/components/icons/banknote";
import { BarChartIcon } from "@/components/icons/bar-chart";
import { BellIcon } from "@/components/icons/bell";
import { BellOffIcon } from "@/components/icons/bell-off";
import { BellRingIcon } from "@/components/icons/bell-ring";
import { BlocksIcon } from "@/components/icons/blocks";
import { BluetoothIcon } from "@/components/icons/bluetooth";
import { BoldIcon } from "@/components/icons/bold";
import { BookIcon } from "@/components/icons/book";
import { BookOpenIcon } from "@/components/icons/book-open";
import { BookmarkIcon } from "@/components/icons/bookmark";
import { BotIcon } from "@/components/icons/bot";
import { BoxIcon } from "@/components/icons/box";
import { BracesIcon } from "@/components/icons/braces";
import { BriefcaseIcon } from "@/components/icons/briefcase";
import { BugIcon } from "@/components/icons/bug";
import { BuildingIcon } from "@/components/icons/building";
import { CalculatorIcon } from "@/components/icons/calculator";
import { CalendarIcon } from "@/components/icons/calendar";
import { CalendarCheckIcon } from "@/components/icons/calendar-check";
import { CalendarPlusIcon } from "@/components/icons/calendar-plus";
import { CameraIcon } from "@/components/icons/camera";
import { CarIcon } from "@/components/icons/car";
import { CheckIcon } from "@/components/icons/check";
import { CheckCheckIcon } from "@/components/icons/check-check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { ChevronsDownIcon } from "@/components/icons/chevrons-down";
import { ChevronsLeftIcon } from "@/components/icons/chevrons-left";
import { ChevronsRightIcon } from "@/components/icons/chevrons-right";
import { ChevronsUpIcon } from "@/components/icons/chevrons-up";
import { ChevronsUpDownIcon } from "@/components/icons/chevrons-up-down";
import { CircleAlertIcon } from "@/components/icons/circle-alert";
import { CircleCheckIcon } from "@/components/icons/circle-check";
import { CircleDashedIcon } from "@/components/icons/circle-dashed";
import { CircleDotIcon } from "@/components/icons/circle-dot";
import { CircleHelpIcon } from "@/components/icons/circle-help";
import { CircleMinusIcon } from "@/components/icons/circle-minus";
import { CirclePlusIcon } from "@/components/icons/circle-plus";
import { CircleUserIcon } from "@/components/icons/circle-user";
import { CircleXIcon } from "@/components/icons/circle-x";
import { ClipboardIcon } from "@/components/icons/clipboard";
import { ClipboardCheckIcon } from "@/components/icons/clipboard-check";
import { ClockIcon } from "@/components/icons/clock";
import { CloudIcon } from "@/components/icons/cloud";
import { CloudAlertIcon } from "@/components/icons/cloud-alert";
import { CloudDownloadIcon } from "@/components/icons/cloud-download";
import { CloudRainIcon } from "@/components/icons/cloud-rain";
import { CloudUploadIcon } from "@/components/icons/cloud-upload";
import { CodeIcon } from "@/components/icons/code";
import { CoffeeIcon } from "@/components/icons/coffee";
import { ColumnsIcon } from "@/components/icons/columns";
import { CommandIcon } from "@/components/icons/command";
import { CompassIcon } from "@/components/icons/compass";
import { ComponentIcon } from "@/components/icons/component";
import { CopyIcon } from "@/components/icons/copy";
import { CornerDownLeftIcon } from "@/components/icons/corner-down-left";
import { CpuIcon } from "@/components/icons/cpu";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { DatabaseIcon } from "@/components/icons/database";
import { DollarSignIcon } from "@/components/icons/dollar-sign";
import { DownloadIcon } from "@/components/icons/download";
import { DropletIcon } from "@/components/icons/droplet";
import { ExpandIcon } from "@/components/icons/expand";
import { ExternalLinkIcon } from "@/components/icons/external-link";
import { EyeIcon } from "@/components/icons/eye";
import { EyeOffIcon } from "@/components/icons/eye-off";
import { FileIcon } from "@/components/icons/file";
import { FileCodeIcon } from "@/components/icons/file-code";
import { FileDownIcon } from "@/components/icons/file-down";
import { FileImageIcon } from "@/components/icons/file-image";
import { FilePlusIcon } from "@/components/icons/file-plus";
import { FileTextIcon } from "@/components/icons/file-text";
import { FileUpIcon } from "@/components/icons/file-up";
import { FilterIcon } from "@/components/icons/filter";
import { FlagIcon } from "@/components/icons/flag";
import { FolderIcon } from "@/components/icons/folder";
import { FolderOpenIcon } from "@/components/icons/folder-open";
import { FolderPlusIcon } from "@/components/icons/folder-plus";
import { ForwardIcon } from "@/components/icons/forward";
import { GiftIcon } from "@/components/icons/gift";
import { GitBranchIcon } from "@/components/icons/git-branch";
import { GitCommitIcon } from "@/components/icons/git-commit";
import { GitMergeIcon } from "@/components/icons/git-merge";
import { GitPullRequestIcon } from "@/components/icons/git-pull-request";
import { GlobeIcon } from "@/components/icons/globe";
import { GraduationCapIcon } from "@/components/icons/graduation-cap";
import { GridIcon } from "@/components/icons/grid";
import { GripVerticalIcon } from "@/components/icons/grip-vertical";
import { HardDriveIcon } from "@/components/icons/hard-drive";
import { HashIcon } from "@/components/icons/hash";
import { HeadingIcon } from "@/components/icons/heading";
import { HeadphonesIcon } from "@/components/icons/headphones";
import { HeartIcon } from "@/components/icons/heart";
import { HistoryIcon } from "@/components/icons/history";
import { HomeIcon } from "@/components/icons/home";
import { ImageIcon } from "@/components/icons/image";
import { InboxIcon } from "@/components/icons/inbox";
import { InfoIcon } from "@/components/icons/info";
import { ItalicIcon } from "@/components/icons/italic";
import { KanbanIcon } from "@/components/icons/kanban";
import { KeyIcon } from "@/components/icons/key";
import { LandmarkIcon } from "@/components/icons/landmark";
import { LanguagesIcon } from "@/components/icons/languages";
import { LaptopIcon } from "@/components/icons/laptop";
import { LayersIcon } from "@/components/icons/layers";
import { LayoutIcon } from "@/components/icons/layout";
import { LightbulbIcon } from "@/components/icons/lightbulb";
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
import { MailOpenIcon } from "@/components/icons/mail-open";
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
import { PackageIcon } from "@/components/icons/package";
import { PackageCheckIcon } from "@/components/icons/package-check";
import { PaletteIcon } from "@/components/icons/palette";
import { PanelLeftIcon } from "@/components/icons/panel-left";
import { PanelRightIcon } from "@/components/icons/panel-right";
import { PaperclipIcon } from "@/components/icons/paperclip";
import { PauseIcon } from "@/components/icons/pause";
import { PencilIcon } from "@/components/icons/pencil";
import { PercentIcon } from "@/components/icons/percent";
import { PhoneIcon } from "@/components/icons/phone";
import { PieChartIcon } from "@/components/icons/pie-chart";
import { PinIcon } from "@/components/icons/pin";
import { PlaneIcon } from "@/components/icons/plane";
import { PlayIcon } from "@/components/icons/play";
import { PlugIcon } from "@/components/icons/plug";
import { PlugSparkleIcon } from "@/components/icons/plug-sparkle";
import { PlusIcon } from "@/components/icons/plus";
import { PowerIcon } from "@/components/icons/power";
import { PrinterIcon } from "@/components/icons/printer";
import { PuzzleIcon } from "@/components/icons/puzzle";
import { QrCodeIcon } from "@/components/icons/qr-code";
import { QuoteIcon } from "@/components/icons/quote";
import { ReceiptIcon } from "@/components/icons/receipt";
import { RedoIcon } from "@/components/icons/redo";
import { RefreshCwIcon } from "@/components/icons/refresh-cw";
import { ReplyIcon } from "@/components/icons/reply";
import { ReplyAllIcon } from "@/components/icons/reply-all";
import { RocketIcon } from "@/components/icons/rocket";
import { RotateCcwIcon } from "@/components/icons/rotate-ccw";
import { RotateCwIcon } from "@/components/icons/rotate-cw";
import { RowsIcon } from "@/components/icons/rows";
import { SaveIcon } from "@/components/icons/save";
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
import { SkipBackIcon } from "@/components/icons/skip-back";
import { SkipForwardIcon } from "@/components/icons/skip-forward";
import { SlidersIcon } from "@/components/icons/sliders";
import { SmartphoneIcon } from "@/components/icons/smartphone";
import { SmileIcon } from "@/components/icons/smile";
import { SparklesIcon } from "@/components/icons/sparkles";
import { SpinnerIcon } from "@/components/icons/spinner";
import { SquareIcon } from "@/components/icons/square";
import { SquarePenIcon } from "@/components/icons/square-pen";
import { StarIcon } from "@/components/icons/star";
import { StoreIcon } from "@/components/icons/store";
import { StrikethroughIcon } from "@/components/icons/strikethrough";
import { SunIcon } from "@/components/icons/sun";
import { SwatchBookIcon } from "@/components/icons/swatch-book";
import { TableIcon } from "@/components/icons/table";
import { TabletIcon } from "@/components/icons/tablet";
import { TagIcon } from "@/components/icons/tag";
import { TargetIcon } from "@/components/icons/target";
import { TerminalIcon } from "@/components/icons/terminal";
import { ThumbsDownIcon } from "@/components/icons/thumbs-down";
import { ThumbsUpIcon } from "@/components/icons/thumbs-up";
import { TicketIcon } from "@/components/icons/ticket";
import { TimerIcon } from "@/components/icons/timer";
import { ToggleOffIcon } from "@/components/icons/toggle-off";
import { ToggleOnIcon } from "@/components/icons/toggle-on";
import { TrashIcon } from "@/components/icons/trash";
import { TrendingDownIcon } from "@/components/icons/trending-down";
import { TrendingUpIcon } from "@/components/icons/trending-up";
import { TriangleAlertIcon } from "@/components/icons/triangle-alert";
import { TrophyIcon } from "@/components/icons/trophy";
import { TruckIcon } from "@/components/icons/truck";
import { TypeIcon } from "@/components/icons/type";
import { UnderlineIcon } from "@/components/icons/underline";
import { UndoIcon } from "@/components/icons/undo";
import { UploadIcon } from "@/components/icons/upload";
import { UserIcon } from "@/components/icons/user";
import { UserCheckIcon } from "@/components/icons/user-check";
import { UserMinusIcon } from "@/components/icons/user-minus";
import { UserPlusIcon } from "@/components/icons/user-plus";
import { UserXIcon } from "@/components/icons/user-x";
import { UsersIcon } from "@/components/icons/users";
import { VideoIcon } from "@/components/icons/video";
import { VideoOffIcon } from "@/components/icons/video-off";
import { VolumeIcon } from "@/components/icons/volume";
import { VolumeOffIcon } from "@/components/icons/volume-off";
import { WalletIcon } from "@/components/icons/wallet";
import { WifiIcon } from "@/components/icons/wifi";
import { WifiOffIcon } from "@/components/icons/wifi-off";
import { XIcon } from "@/components/icons/x";
import { ZapIcon } from "@/components/icons/zap";
import { ZoomInIcon } from "@/components/icons/zoom-in";
import { ZoomOutIcon } from "@/components/icons/zoom-out";
import type { IconProps } from "@/components/icons/icon";
import type { IconName } from "@/lib/icons";

export const DRAWINGS: Record<IconName, ComponentType<IconProps>> = {
  "alarm-clock": AlarmClockIcon,
  "align-center": AlignCenterIcon,
  "align-left": AlignLeftIcon,
  "align-right": AlignRightIcon,
  "app-window": AppWindowIcon,
  archive: ArchiveIcon,
  "arrow-down": ArrowDownIcon,
  "arrow-down-left": ArrowDownLeftIcon,
  "arrow-down-right": ArrowDownRightIcon,
  "arrow-left": ArrowLeftIcon,
  "arrow-right": ArrowRightIcon,
  "arrow-up": ArrowUpIcon,
  "arrow-up-down": ArrowUpDownIcon,
  "arrow-up-left": ArrowUpLeftIcon,
  "arrow-up-right": ArrowUpRightIcon,
  "at-sign": AtSignIcon,
  award: AwardIcon,
  "badge-check": BadgeCheckIcon,
  ban: BanIcon,
  banknote: BanknoteIcon,
  "bar-chart": BarChartIcon,
  bell: BellIcon,
  "bell-off": BellOffIcon,
  "bell-ring": BellRingIcon,
  blocks: BlocksIcon,
  bluetooth: BluetoothIcon,
  bold: BoldIcon,
  book: BookIcon,
  "book-open": BookOpenIcon,
  bookmark: BookmarkIcon,
  bot: BotIcon,
  box: BoxIcon,
  braces: BracesIcon,
  briefcase: BriefcaseIcon,
  bug: BugIcon,
  building: BuildingIcon,
  calculator: CalculatorIcon,
  calendar: CalendarIcon,
  "calendar-check": CalendarCheckIcon,
  "calendar-plus": CalendarPlusIcon,
  camera: CameraIcon,
  car: CarIcon,
  check: CheckIcon,
  "check-check": CheckCheckIcon,
  "chevron-down": ChevronDownIcon,
  "chevron-left": ChevronLeftIcon,
  "chevron-right": ChevronRightIcon,
  "chevron-up": ChevronUpIcon,
  "chevrons-down": ChevronsDownIcon,
  "chevrons-left": ChevronsLeftIcon,
  "chevrons-right": ChevronsRightIcon,
  "chevrons-up": ChevronsUpIcon,
  "chevrons-up-down": ChevronsUpDownIcon,
  "circle-alert": CircleAlertIcon,
  "circle-check": CircleCheckIcon,
  "circle-dashed": CircleDashedIcon,
  "circle-dot": CircleDotIcon,
  "circle-help": CircleHelpIcon,
  "circle-minus": CircleMinusIcon,
  "circle-plus": CirclePlusIcon,
  "circle-user": CircleUserIcon,
  "circle-x": CircleXIcon,
  clipboard: ClipboardIcon,
  "clipboard-check": ClipboardCheckIcon,
  clock: ClockIcon,
  cloud: CloudIcon,
  "cloud-alert": CloudAlertIcon,
  "cloud-download": CloudDownloadIcon,
  "cloud-rain": CloudRainIcon,
  "cloud-upload": CloudUploadIcon,
  code: CodeIcon,
  coffee: CoffeeIcon,
  columns: ColumnsIcon,
  command: CommandIcon,
  compass: CompassIcon,
  component: ComponentIcon,
  copy: CopyIcon,
  "corner-down-left": CornerDownLeftIcon,
  cpu: CpuIcon,
  "credit-card": CreditCardIcon,
  database: DatabaseIcon,
  "dollar-sign": DollarSignIcon,
  download: DownloadIcon,
  droplet: DropletIcon,
  expand: ExpandIcon,
  "external-link": ExternalLinkIcon,
  eye: EyeIcon,
  "eye-off": EyeOffIcon,
  file: FileIcon,
  "file-code": FileCodeIcon,
  "file-down": FileDownIcon,
  "file-image": FileImageIcon,
  "file-plus": FilePlusIcon,
  "file-text": FileTextIcon,
  "file-up": FileUpIcon,
  filter: FilterIcon,
  flag: FlagIcon,
  folder: FolderIcon,
  "folder-open": FolderOpenIcon,
  "folder-plus": FolderPlusIcon,
  forward: ForwardIcon,
  gift: GiftIcon,
  "git-branch": GitBranchIcon,
  "git-commit": GitCommitIcon,
  "git-merge": GitMergeIcon,
  "git-pull-request": GitPullRequestIcon,
  globe: GlobeIcon,
  "graduation-cap": GraduationCapIcon,
  grid: GridIcon,
  "grip-vertical": GripVerticalIcon,
  "hard-drive": HardDriveIcon,
  hash: HashIcon,
  heading: HeadingIcon,
  headphones: HeadphonesIcon,
  heart: HeartIcon,
  history: HistoryIcon,
  home: HomeIcon,
  image: ImageIcon,
  inbox: InboxIcon,
  info: InfoIcon,
  italic: ItalicIcon,
  kanban: KanbanIcon,
  key: KeyIcon,
  landmark: LandmarkIcon,
  languages: LanguagesIcon,
  laptop: LaptopIcon,
  layers: LayersIcon,
  layout: LayoutIcon,
  lightbulb: LightbulbIcon,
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
  "mail-open": MailOpenIcon,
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
  package: PackageIcon,
  "package-check": PackageCheckIcon,
  palette: PaletteIcon,
  "panel-left": PanelLeftIcon,
  "panel-right": PanelRightIcon,
  paperclip: PaperclipIcon,
  pause: PauseIcon,
  pencil: PencilIcon,
  percent: PercentIcon,
  phone: PhoneIcon,
  "pie-chart": PieChartIcon,
  pin: PinIcon,
  plane: PlaneIcon,
  play: PlayIcon,
  plug: PlugIcon,
  "plug-sparkle": PlugSparkleIcon,
  plus: PlusIcon,
  power: PowerIcon,
  printer: PrinterIcon,
  puzzle: PuzzleIcon,
  "qr-code": QrCodeIcon,
  quote: QuoteIcon,
  receipt: ReceiptIcon,
  redo: RedoIcon,
  "refresh-cw": RefreshCwIcon,
  reply: ReplyIcon,
  "reply-all": ReplyAllIcon,
  rocket: RocketIcon,
  "rotate-ccw": RotateCcwIcon,
  "rotate-cw": RotateCwIcon,
  rows: RowsIcon,
  save: SaveIcon,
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
  "skip-back": SkipBackIcon,
  "skip-forward": SkipForwardIcon,
  sliders: SlidersIcon,
  smartphone: SmartphoneIcon,
  smile: SmileIcon,
  sparkles: SparklesIcon,
  spinner: SpinnerIcon,
  square: SquareIcon,
  "square-pen": SquarePenIcon,
  star: StarIcon,
  store: StoreIcon,
  strikethrough: StrikethroughIcon,
  sun: SunIcon,
  "swatch-book": SwatchBookIcon,
  table: TableIcon,
  tablet: TabletIcon,
  tag: TagIcon,
  target: TargetIcon,
  terminal: TerminalIcon,
  "thumbs-down": ThumbsDownIcon,
  "thumbs-up": ThumbsUpIcon,
  ticket: TicketIcon,
  timer: TimerIcon,
  "toggle-off": ToggleOffIcon,
  "toggle-on": ToggleOnIcon,
  trash: TrashIcon,
  "trending-down": TrendingDownIcon,
  "trending-up": TrendingUpIcon,
  "triangle-alert": TriangleAlertIcon,
  trophy: TrophyIcon,
  truck: TruckIcon,
  type: TypeIcon,
  underline: UnderlineIcon,
  undo: UndoIcon,
  upload: UploadIcon,
  user: UserIcon,
  "user-check": UserCheckIcon,
  "user-minus": UserMinusIcon,
  "user-plus": UserPlusIcon,
  "user-x": UserXIcon,
  users: UsersIcon,
  video: VideoIcon,
  "video-off": VideoOffIcon,
  volume: VolumeIcon,
  "volume-off": VolumeOffIcon,
  wallet: WalletIcon,
  wifi: WifiIcon,
  "wifi-off": WifiOffIcon,
  x: XIcon,
  zap: ZapIcon,
  "zoom-in": ZoomInIcon,
  "zoom-out": ZoomOutIcon,
};
