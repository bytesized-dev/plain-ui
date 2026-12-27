import type { IconVariant } from "@/components/icons/icon";
import { packNavIcon, type IconNav } from "@/lib/icon-nav";
import { rankIcons } from "@/lib/icon-search";

/**
 * The styles every icon is drawn in, the default first. The pickers, the pages
 * and the MCP server list them from here. A new style is a value of IconVariant
 * in components/icons/icon.tsx, a line here, and a case in icon-styles.tsx.
 */
export const ICON_STYLES = [
  { id: "outline", label: "Outline", text: "For most places." },
  { id: "solid", label: "Solid", text: "For the selected item." },
  { id: "duotone", label: "Duotone", text: "Lines over a light tint, for a card or a feature list." },
  { id: "tonal", label: "Tonal", text: "Two tones and no lines, for an empty state." },
  { id: "glass", label: "Glass", text: "A clear pane in front of a darker back, from 24px." },
  { id: "accent", label: "Accent", text: "Lines with one detail in your accent colour." },
] as const satisfies readonly { id: IconVariant; label: string; text: string }[];

/** The default style, which the code leaves out. */
export const ICON_STYLE: IconVariant = ICON_STYLES[0].id;

export const isIconStyle = (value: string | null): value is IconVariant => ICON_STYLES.some((s) => s.id === value);

/* Made once. The search says it for every icon, and a new ListFormat each time took most of its start. */
let stylesInWords: string | undefined;

/** "outline and solid", for a sentence. */
export const iconStyles = () => (stylesInWords ??= new Intl.ListFormat("en-GB").format(ICON_STYLES.map((s) => s.label.toLowerCase())));

/** The sizes the pages show an icon at, in pixels. They are drawn for the first. */
export const ICON_PIXELS = [16, 20, 24, 32] as const;

/*
 * Every Plain icon, by category and then A to Z. The drawings are in
 * components/icons/<name>.tsx. The words are what people search for,
 * including the names other icon sets use for the same thing.
 */
export const ICON_CATEGORIES = [
  { id: "actions", label: "Actions", text: "What a button does." },
  { id: "arrows", label: "Arrows", text: "Directions, and open and close." },
  { id: "people", label: "People and messages", text: "Accounts, mail and chat." },
  { id: "files", label: "Files", text: "Documents, folders and what is saved." },
  { id: "status", label: "Status", text: "How something is going, and what people think of it." },
  { id: "time", label: "Time and dates", text: "When something happens, and how long it takes." },
  { id: "commerce", label: "Money and shops", text: "Paying, buying and what is for sale." },
  { id: "charts", label: "Charts", text: "Numbers over time." },
  { id: "media", label: "Media", text: "Pictures, sound and video." },
  { id: "devices", label: "Devices", text: "Screens, servers and the connection between them." },
  { id: "places", label: "Places and travel", text: "Where something is, and the way there." },
  { id: "security", label: "Security", text: "Who gets in, and what stays hidden." },
  { id: "objects", label: "Objects", text: "Everyday things." },
  { id: "home", label: "Home", text: "Rooms, furniture and what is in them." },
  { id: "health", label: "Health", text: "Care, medicine and the body." },
  { id: "fashion", label: "Clothes and beauty", text: "What people wear, and how they look after themselves." },
  { id: "food", label: "Food and drink", text: "What is on the table, and in the kitchen." },
  { id: "nature", label: "Weather and nature", text: "The sky, plants and animals." },
  { id: "education", label: "School and science", text: "Learning, the lab and the stage." },
  { id: "sports", label: "Sports and games", text: "Balls, cards and what you play with." },
  { id: "music", label: "Music", text: "Instruments, and what plays a song." },
  { id: "holidays", label: "Holidays and parties", text: "What people celebrate, and how." },
  { id: "tools", label: "Tools", text: "What you build and repair with." },
  { id: "layout", label: "Layout", text: "How a page is laid out." },
  { id: "text", label: "Text", text: "What an editor needs." },
  { id: "code", label: "Code", text: "Source, branches and the terminal." },
] as const;

/** Every icon by category, for the sidebar. */

export type IconCategory = (typeof ICON_CATEGORIES)[number]["id"];

export const ICONS = [
  { name: "check", title: "Check", category: "actions", words: "done tick confirm success selected" },
  { name: "check-check", title: "Check all", category: "actions", words: "read done seen all mark check-check" },
  { name: "circle-minus", title: "Circle minus", category: "actions", words: "remove subtract less round" },
  { name: "circle-plus", title: "Circle plus", category: "actions", words: "add new create round" },
  { name: "x", title: "Close", category: "actions", words: "close cancel dismiss clear remove x" },
  { name: "square-pen", title: "Compose", category: "actions", words: "square-pen write new edit message" },
  { name: "copy", title: "Copy", category: "actions", words: "duplicate clipboard" },
  { name: "download", title: "Download", category: "actions", words: "save export" },
  { name: "expand", title: "Expand", category: "actions", words: "maximize-2 fullscreen enlarge grow" },
  { name: "filter", title: "Filter", category: "actions", words: "list-filter narrow refine funnel" },
  { name: "flag", title: "Flag", category: "actions", words: "priority mark report" },
  { name: "grip-vertical", title: "Grip", category: "actions", words: "drag handle reorder move" },
  { name: "hash", title: "Hash", category: "actions", words: "channel number pound hashtag tag room" },
  { name: "link", title: "Link", category: "actions", words: "url chain copy address" },
  { name: "log-in", title: "Log in", category: "actions", words: "sign in enter login access" },
  { name: "log-out", title: "Log out", category: "actions", words: "sign out leave exit" },
  { name: "maximize", title: "Maximize", category: "actions", words: "fullscreen corners enlarge full screen bigger" },
  { name: "minimize", title: "Minimize", category: "actions", words: "exit fullscreen corners smaller shrink reduce" },
  { name: "minus", title: "Minus", category: "actions", words: "remove subtract less" },
  { name: "more", title: "More", category: "actions", words: "more-horizontal ellipsis menu options overflow dots" },
  { name: "paperclip", title: "Paperclip", category: "actions", words: "attach file attachment upload" },
  { name: "pencil", title: "Pencil", category: "actions", words: "edit rename write change" },
  { name: "plus", title: "Plus", category: "actions", words: "add new create" },
  { name: "power", title: "Power", category: "actions", words: "on off turn switch shut down standby" },
  { name: "qr-code", title: "QR code", category: "actions", words: "barcode scan link square pay" },
  { name: "refresh-cw", title: "Refresh", category: "actions", words: "reload sync update refresh again rotate" },
  { name: "rotate-ccw", title: "Rotate", category: "actions", words: "retry reset refresh reload rotate-ccw restart" },
  { name: "rotate-cw", title: "Rotate right", category: "actions", words: "redo turn clockwise refresh reload rotate-cw" },
  { name: "save", title: "Save", category: "actions", words: "floppy disk store keep write" },
  { name: "search", title: "Search", category: "actions", words: "find magnifier lookup" },
  { name: "send", title: "Send", category: "actions", words: "submit message post paper plane" },
  { name: "settings", title: "Settings", category: "actions", words: "gear cog preferences options" },
  { name: "share", title: "Share", category: "actions", words: "share-2 send publish network nodes" },
  { name: "sliders", title: "Sliders", category: "actions", words: "sliders-horizontal settings-2 controls adjust preferences options" },
  { name: "trash", title: "Trash", category: "actions", words: "delete remove bin trash-2" },
  { name: "upload", title: "Upload", category: "actions", words: "import send file attach" },
  { name: "zap", title: "Zap", category: "actions", words: "automation fast bolt lightning shortcut" },
  { name: "zoom-in", title: "Zoom in", category: "actions", words: "magnify enlarge plus closer bigger" },
  { name: "zoom-out", title: "Zoom out", category: "actions", words: "magnify reduce minus further smaller" },
  { name: "arrow-down", title: "Arrow down", category: "arrows", words: "descend sort decrease" },
  { name: "arrow-down-left", title: "Arrow down left", category: "arrows", words: "incoming receive diagonal" },
  { name: "arrow-down-right", title: "Arrow down right", category: "arrows", words: "fall decrease trend" },
  { name: "arrow-left", title: "Arrow left", category: "arrows", words: "back previous return" },
  { name: "arrow-right", title: "Arrow right", category: "arrows", words: "next forward continue" },
  { name: "arrow-up", title: "Arrow up", category: "arrows", words: "send rise increase" },
  { name: "arrow-up-down", title: "Arrow up down", category: "arrows", words: "sort order reorder swap" },
  { name: "arrow-up-left", title: "Arrow up left", category: "arrows", words: "diagonal back outward" },
  { name: "arrow-up-right", title: "Arrow up right", category: "arrows", words: "external open link outside" },
  { name: "chevron-down", title: "Chevron down", category: "arrows", words: "expand caret select open" },
  { name: "chevron-left", title: "Chevron left", category: "arrows", words: "back previous caret" },
  { name: "chevron-right", title: "Chevron right", category: "arrows", words: "next forward caret submenu" },
  { name: "chevron-up", title: "Chevron up", category: "arrows", words: "collapse caret less" },
  { name: "chevrons-down", title: "Chevrons down", category: "arrows", words: "expand all more double scroll" },
  { name: "chevrons-left", title: "Chevrons left", category: "arrows", words: "collapse hide first double" },
  { name: "chevrons-right", title: "Chevrons right", category: "arrows", words: "expand open last double" },
  { name: "chevrons-up", title: "Chevrons up", category: "arrows", words: "collapse all less double top" },
  { name: "chevrons-up-down", title: "Chevrons up down", category: "arrows", words: "select sort combobox expand picker" },
  { name: "corner-down-left", title: "Corner down left", category: "arrows", words: "enter return key submit" },
  { name: "external-link", title: "External link", category: "arrows", words: "open new tab window leave site" },
  { name: "forward", title: "Forward", category: "arrows", words: "send on share mail" },
  { name: "move-horizontal", title: "Move horizontally", category: "arrows", words: "resize width stretch both sides" },
  { name: "redo", title: "Redo", category: "arrows", words: "again repeat history redo-2" },
  { name: "reply", title: "Reply", category: "arrows", words: "answer respond back mail" },
  { name: "reply-all", title: "Reply all", category: "arrows", words: "answer everyone mail" },
  { name: "undo", title: "Undo", category: "arrows", words: "back revert history undo-2" },
  { name: "user-plus", title: "Add user", category: "people", words: "user-plus invite member new" },
  { name: "at-sign", title: "At sign", category: "people", words: "at mention email handle address" },
  { name: "bell", title: "Bell", category: "people", words: "notification alert reminder" },
  { name: "bell-ring", title: "Bell ringing", category: "people", words: "bell-ring alert subscribe notification" },
  { name: "bot", title: "Bot", category: "people", words: "robot agent assistant ai" },
  { name: "circle-user", title: "Circle user", category: "people", words: "account profile avatar round" },
  { name: "inbox", title: "Inbox", category: "people", words: "mail tray messages" },
  { name: "mail", title: "Mail", category: "people", words: "email letter envelope invite" },
  { name: "mail-open", title: "Mail open", category: "people", words: "read email opened letter envelope" },
  { name: "megaphone", title: "Megaphone", category: "people", words: "announce marketing broadcast news" },
  { name: "message", title: "Message", category: "people", words: "message-square chat comment reply conversation" },
  { name: "message-text", title: "Message text", category: "people", words: "message-square-text prompt comment note chat" },
  { name: "phone", title: "Phone", category: "people", words: "call telephone contact" },
  { name: "user-minus", title: "Remove user", category: "people", words: "user-minus kick member delete" },
  { name: "smile", title: "Smile", category: "people", words: "emoji reaction face happy" },
  { name: "user", title: "User", category: "people", words: "person account profile member" },
  { name: "user-check", title: "User check", category: "people", words: "verified approved member accepted" },
  { name: "user-x", title: "User x", category: "people", words: "remove block ban reject member" },
  { name: "users", title: "Users", category: "people", words: "people team members group" },
  { name: "archive", title: "Archive", category: "files", words: "box store old put away" },
  { name: "book", title: "Book", category: "files", words: "read docs manual library guide" },
  { name: "book-open", title: "Book open", category: "files", words: "book-open docs read guide manual" },
  { name: "bookmark", title: "Bookmark", category: "files", words: "save read later keep" },
  { name: "clipboard", title: "Clipboard", category: "files", words: "paste copy board" },
  { name: "clipboard-check", title: "Clipboard check", category: "files", words: "task done survey approved copied" },
  { name: "file", title: "File", category: "files", words: "document page blank" },
  { name: "file-code", title: "File code", category: "files", words: "file-code source script" },
  { name: "file-down", title: "File download", category: "files", words: "export save document page" },
  { name: "file-image", title: "File image", category: "files", words: "picture photo jpg png document page" },
  { name: "file-plus", title: "File plus", category: "files", words: "add new create document page" },
  { name: "file-text", title: "File text", category: "files", words: "file-text document page notes article" },
  { name: "file-up", title: "File upload", category: "files", words: "file-up attach import" },
  { name: "folder", title: "Folder", category: "files", words: "directory project" },
  { name: "folder-open", title: "Folder open", category: "files", words: "folder-open directory project" },
  { name: "folder-plus", title: "Folder plus", category: "files", words: "new folder create add" },
  { name: "pin", title: "Pin", category: "files", words: "pushpin keep fix stick" },
  { name: "circle-alert", title: "Alert", category: "status", words: "circle-alert error warning problem exclamation" },
  { name: "award", title: "Award", category: "status", words: "badge prize certificate ribbon quality winner" },
  { name: "badge-check", title: "Badge check", category: "status", words: "verified trusted official account seal" },
  { name: "ban", title: "Ban", category: "status", words: "block forbidden not allowed prohibited stop disabled" },
  { name: "bell-off", title: "Bell off", category: "status", words: "mute silence unsubscribe notifications" },
  { name: "circle-check", title: "Circle check", category: "status", words: "circle-check success done complete" },
  { name: "circle-dashed", title: "Circle dashed", category: "status", words: "circle-dashed backlog draft empty pending" },
  { name: "circle-dot", title: "Circle dot", category: "status", words: "circle-dot open issue record target radio" },
  { name: "circle-x", title: "Circle x", category: "status", words: "cancel error failed remove x-circle" },
  { name: "heart", title: "Heart", category: "status", words: "like love favourite favorite save wishlist" },
  { name: "circle-help", title: "Help", category: "status", words: "question help-circle support info" },
  { name: "info", title: "Info", category: "status", words: "about help details circle-info" },
  { name: "loader", title: "Loader", category: "status", words: "loading spinner wait progress loader-2 loader-circle busy" },
  { name: "spinner", title: "Spinner", category: "status", words: "loading wait busy progress" },
  { name: "star", title: "Star", category: "status", words: "favourite rate bookmark save" },
  { name: "trophy", title: "Trophy", category: "status", words: "award prize win achievement cup" },
  { name: "triangle-alert", title: "Warning", category: "status", words: "triangle-alert caution danger alert" },
  { name: "alarm-clock", title: "Alarm clock", category: "time", words: "wake reminder morning time bell" },
  { name: "calendar", title: "Calendar", category: "time", words: "calendar-days date day schedule event" },
  { name: "calendar-check", title: "Calendar check", category: "time", words: "booked done confirmed date schedule event day" },
  { name: "calendar-plus", title: "Calendar plus", category: "time", words: "add new book date schedule event day" },
  { name: "clock", title: "Clock", category: "time", words: "time schedule recent history pending" },
  { name: "history", title: "History", category: "time", words: "versions time back clock past" },
  { name: "timer", title: "Timer", category: "time", words: "stopwatch countdown clock duration speed" },
  { name: "banknote", title: "Banknote", category: "commerce", words: "cash money bill payment dollar" },
  { name: "box", title: "Box", category: "commerce", words: "package product cube component" },
  { name: "calculator", title: "Calculator", category: "commerce", words: "math sums numbers count tax" },
  { name: "credit-card", title: "Credit card", category: "commerce", words: "credit-card payment billing" },
  { name: "dollar-sign", title: "Dollar sign", category: "commerce", words: "money currency price amount" },
  { name: "landmark", title: "Landmark", category: "commerce", words: "bank finance institution museum government columns" },
  { name: "package", title: "Package", category: "commerce", words: "box parcel delivery product shipping order" },
  { name: "package-check", title: "Package check", category: "commerce", words: "package-check delivered shipped parcel order" },
  { name: "percent", title: "Percent", category: "commerce", words: "discount sale rate share percentage tax" },
  { name: "receipt", title: "Receipt", category: "commerce", words: "invoice bill payment order" },
  { name: "shopping-bag", title: "Shopping bag", category: "commerce", words: "buy shop store order purchase" },
  { name: "shopping-cart", title: "Shopping cart", category: "commerce", words: "basket buy shop checkout trolley store" },
  { name: "store", title: "Store", category: "commerce", words: "shop storefront market retail" },
  { name: "tag", title: "Tag", category: "commerce", words: "label price category" },
  { name: "ticket", title: "Ticket", category: "commerce", words: "event pass coupon admission voucher cinema" },
  { name: "wallet", title: "Wallet", category: "commerce", words: "money pay payment balance cash funds" },
  { name: "bar-chart", title: "Bar chart", category: "charts", words: "bar-chart-3 analytics report stats graph" },
  { name: "line-chart", title: "Line chart", category: "charts", words: "graph trend analytics report" },
  { name: "pie-chart", title: "Pie chart", category: "charts", words: "chart analytics report share breakdown" },
  { name: "target", title: "Target", category: "charts", words: "goal aim objective" },
  { name: "trending-down", title: "Trending down", category: "charts", words: "loss decrease drop fall decline" },
  { name: "trending-up", title: "Trending up", category: "charts", words: "growth increase rise gain profit" },
  { name: "camera", title: "Camera", category: "media", words: "photo picture snapshot shoot lens" },
  { name: "headphones", title: "Headphones", category: "media", words: "support audio music help" },
  { name: "image", title: "Image", category: "media", words: "photo picture gallery upload cover" },
  { name: "mic", title: "Mic", category: "media", words: "microphone voice record audio" },
  { name: "pause", title: "Pause", category: "media", words: "stop hold wait" },
  { name: "play", title: "Play", category: "media", words: "start run resume video" },
  { name: "skip-back", title: "Skip back", category: "media", words: "previous track song player start" },
  { name: "skip-forward", title: "Skip forward", category: "media", words: "next track song player" },
  { name: "square", title: "Stop", category: "media", words: "square shape end halt" },
  { name: "video", title: "Video", category: "media", words: "camera meeting call record film" },
  { name: "video-off", title: "Video off", category: "media", words: "camera disabled mute no meeting call" },
  { name: "volume", title: "Volume", category: "media", words: "sound speaker audio loud unmute" },
  { name: "volume-off", title: "Volume off", category: "media", words: "mute silent quiet sound speaker volume-x" },
  { name: "bluetooth", title: "Bluetooth", category: "devices", words: "wireless pair connect" },
  { name: "cloud", title: "Cloud", category: "devices", words: "weather hosting online storage sync" },
  { name: "cloud-alert", title: "Cloud alert", category: "devices", words: "cloud-alert offline outage connection" },
  { name: "cloud-download", title: "Cloud download", category: "devices", words: "sync restore get save storage" },
  { name: "cloud-upload", title: "Cloud upload", category: "devices", words: "sync backup send save storage" },
  { name: "command", title: "Command", category: "devices", words: "command cmd key keyboard shortcut mac looped square" },
  { name: "cpu", title: "CPU", category: "devices", words: "chip processor hardware ai compute" },
  { name: "database", title: "Database", category: "devices", words: "data storage sql records server tables" },
  { name: "hard-drive", title: "Hard drive", category: "devices", words: "disk storage ssd backup server" },
  { name: "laptop", title: "Laptop", category: "devices", words: "computer macbook notebook pc" },
  { name: "monitor", title: "Monitor", category: "devices", words: "desktop screen display computer" },
  { name: "plug", title: "Plug", category: "devices", words: "power electric outlet connect energy socket" },
  { name: "printer", title: "Printer", category: "devices", words: "print paper page copy document" },
  { name: "server", title: "Server", category: "devices", words: "hosting backend machine rack deploy" },
  { name: "smartphone", title: "Smartphone", category: "devices", words: "smartphone mobile device" },
  { name: "tablet", title: "Tablet", category: "devices", words: "ipad device" },
  { name: "wifi", title: "Wi-Fi", category: "devices", words: "wireless internet network connection signal" },
  { name: "wifi-off", title: "Wi-Fi off", category: "devices", words: "offline no internet disconnected network" },
  { name: "building", title: "Building", category: "places", words: "company office organisation organization" },
  { name: "car", title: "Car", category: "places", words: "vehicle drive auto taxi ride parking" },
  { name: "compass", title: "Compass", category: "places", words: "direction north explore navigate discover browse" },
  { name: "globe", title: "Globe", category: "places", words: "language world web internet region earth" },
  { name: "home", title: "Home", category: "places", words: "house start dashboard overview" },
  { name: "locate", title: "Locate", category: "places", words: "locate-fixed gps position target here" },
  { name: "map-pin", title: "Map pin", category: "places", words: "location place address marker map" },
  { name: "plane", title: "Plane", category: "places", words: "flight travel trip airport airplane fly" },
  { name: "truck", title: "Truck", category: "places", words: "delivery shipping order" },
  { name: "eye", title: "Eye", category: "security", words: "show view preview visible" },
  { name: "eye-off", title: "Eye off", category: "security", words: "eye-off hide hidden private password" },
  { name: "key", title: "Key", category: "security", words: "key-round password secret api access" },
  { name: "lock", title: "Lock", category: "security", words: "padlock private secure password" },
  { name: "lock-open", title: "Lock open", category: "security", words: "unlock unlocked public access open" },
  { name: "shield", title: "Shield", category: "security", words: "security protect safe privacy" },
  { name: "briefcase", title: "Briefcase", category: "objects", words: "deal work job portfolio" },
  { name: "bug", title: "Bug", category: "objects", words: "error issue defect debug" },
  { name: "graduation-cap", title: "Graduation cap", category: "objects", words: "degree school education training course" },
  { name: "lightbulb", title: "Lightbulb", category: "objects", words: "idea tip hint light suggestion insight" },
  { name: "moon", title: "Moon", category: "objects", words: "dark night mode theme" },
  { name: "palette", title: "Palette", category: "objects", words: "colour color theme paint" },
  { name: "puzzle", title: "Puzzle", category: "objects", words: "integration app extension plugin add-on" },
  { name: "rocket", title: "Rocket", category: "objects", words: "launch deploy ship start" },
  { name: "service-bell", title: "Service bell", category: "objects", words: "concierge reception hotel service desk" },
  { name: "shirt", title: "Shirt", category: "objects", words: "t-shirt tee clothes print apparel" },
  { name: "sparkles", title: "Sparkles", category: "objects", words: "ai magic generate new" },
  { name: "sun", title: "Sun", category: "objects", words: "light day mode theme" },
  { name: "thumbs-down", title: "Thumbs down", category: "objects", words: "dislike no reject bad disagree vote" },
  { name: "thumbs-up", title: "Thumbs up", category: "objects", words: "like yes approve good agree vote" },
  { name: "coffee", title: "Coffee", category: "food", words: "cup tea mug hot drink cafe break" },
  { name: "droplet", title: "Drop", category: "nature", words: "water liquid blood oil rain ink" },
  { name: "cloud-rain", title: "Rain", category: "nature", words: "wet drizzle weather forecast cloud" },
  { name: "gift", title: "Gift", category: "holidays", words: "present reward bonus birthday surprise" },
  { name: "app-window", title: "App window", category: "layout", words: "app-window browser screen" },
  { name: "blocks", title: "Blocks", category: "layout", words: "block parts build components" },
  { name: "kanban", title: "Board", category: "layout", words: "kanban folder-kanban project columns cards" },
  { name: "columns", title: "Columns", category: "layout", words: "columns-3 table view split" },
  { name: "component", title: "Component", category: "layout", words: "design system part variant diamond" },
  { name: "grid", title: "Grid", category: "layout", words: "layout-grid gallery tiles view cards" },
  { name: "layers", title: "Layers", category: "layout", words: "stack views group" },
  { name: "layout", title: "Layout", category: "layout", words: "layout-template page section block" },
  { name: "menu", title: "Menu", category: "layout", words: "hamburger navigation open" },
  { name: "panel-right", title: "Panel right", category: "layout", words: "sidebar inspector drawer" },
  { name: "rows", title: "Rows", category: "layout", words: "rows-3 table view density split" },
  { name: "shapes", title: "Shapes", category: "layout", words: "icons assets library elements" },
  { name: "panel-left", title: "Sidebar", category: "layout", words: "panel-left sidebar collapse toggle" },
  { name: "swatch-book", title: "Swatches", category: "layout", words: "swatch-book colours palette theme design tokens" },
  { name: "table", title: "Table", category: "layout", words: "cells spreadsheet database columns rows" },
  { name: "toggle-off", title: "Toggle off", category: "layout", words: "switch disabled inactive control setting" },
  { name: "toggle-on", title: "Toggle on", category: "layout", words: "switch enabled active control setting" },
  { name: "align-center", title: "Align center", category: "text", words: "text paragraph format center" },
  { name: "align-left", title: "Align left", category: "text", words: "text paragraph format left" },
  { name: "align-right", title: "Align right", category: "text", words: "text paragraph format right" },
  { name: "bold", title: "Bold", category: "text", words: "strong heavy weight format" },
  { name: "list-checks", title: "Checklist", category: "text", words: "list-checks todo tasks done" },
  { name: "heading", title: "Heading", category: "text", words: "title h1 text format editor" },
  { name: "italic", title: "Italic", category: "text", words: "emphasis slant oblique format" },
  { name: "languages", title: "Languages", category: "text", words: "translate translation language i18n locale international" },
  { name: "list", title: "List", category: "text", words: "bullets items rows" },
  { name: "list-ordered", title: "Numbered list", category: "text", words: "ordered list-ordered steps numbers" },
  { name: "quote", title: "Quote", category: "text", words: "blockquote citation" },
  { name: "strikethrough", title: "Strikethrough", category: "text", words: "strike crossed text" },
  { name: "type", title: "Type", category: "text", words: "text letter font heading title" },
  { name: "underline", title: "Underline", category: "text", words: "format line under" },
  { name: "braces", title: "Braces", category: "code", words: "json code object file-json" },
  { name: "git-branch", title: "Branch", category: "code", words: "git-branch fork version source" },
  { name: "code", title: "Code", category: "code", words: "brackets angle inline source" },
  { name: "git-commit", title: "Commit", category: "code", words: "git-commit-horizontal save version history" },
  { name: "git-merge", title: "Git merge", category: "code", words: "merged branch pull request" },
  { name: "plug-sparkle", title: "Plug sparkle", category: "code", words: "mcp model context protocol server connect agent tool integration" },
  { name: "git-pull-request", title: "Pull request", category: "code", words: "git-pull-request merge review code" },
  { name: "terminal", title: "Terminal", category: "code", words: "console shell command cli prompt" },
] as const satisfies readonly { name: string; title: string; category: IconCategory; words: string }[];

export type IconName = (typeof ICONS)[number]["name"];
export type IconItem = (typeof ICONS)[number];

/** "arrow-up-right" becomes "ArrowUpRightIcon". */
export const iconExport = (name: string) => `${name.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase())}Icon`;

/** What someone writes to use it. */
export const iconUsage = (name: string, style: IconVariant = ICON_STYLE) =>
  `import { ${iconExport(name)} } from "@/components/icons/${name}"\n\n<${iconExport(name)}${style === ICON_STYLE ? "" : ` variant="${style}"`} />`;

export const findIcon = (name: string) => ICONS.find((i) => i.name === name);

/** Best matches first: the name, then the title, then the words. */
export const searchIcons = (query: string, limit?: number): IconItem[] => rankIcons(ICONS, query, limit);

export function iconNav(): IconNav {
  return ICON_CATEGORIES.map(({ id, label }) => ({ id, label, items: ICONS.filter((i) => i.category === id).map(packNavIcon) }));
}

/** Icons to look at next: the ones that share a name, then a word, then a category. */
export function relatedIcons(icon: IconItem, count = 8): IconItem[] {
  const parts = icon.name.split("-");
  const words = new Set([...parts, ...icon.words.split(" ")]);
  const score = (other: IconItem) => {
    const names = other.name.split("-");
    return (
      names.filter((n) => parts.includes(n)).length * 6 +
      names.filter((n) => words.has(n)).length * 3 +
      other.words.split(" ").filter((w) => words.has(w)).length * 2 +
      (other.category === icon.category ? 3 : 0)
    );
  };
  return ICONS.filter((other) => other.name !== icon.name)
    .map((i) => ({ i, s: score(i) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, count)
    .map((x) => x.i);
}
