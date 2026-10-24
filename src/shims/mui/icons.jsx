import React from 'react';
import * as LucideIcons from 'lucide-react';

const iconNameMap = {
  AccessTime: 'Clock',
  Add: 'Plus',
  AddCircle: 'PlusCircle',
  AddCircleOutlined: 'PlusCircle',
  AddOutlined: 'Plus',
  AddPhotoAlternateOutlined: 'ImagePlus',
  AdminPanelSettingsOutlined: 'ShieldCheck',
  ArrowBack: 'ArrowLeft',
  ArrowForwardIos: 'ChevronRight',
  ArrowForwardOutlined: 'ArrowRight',
  AssignmentIndOutlined: 'UserCheck',
  BugReport: 'Bug',
  CancelOutlined: 'XCircle',
  Check: 'Check',
  CheckBoxOutlined: 'CheckSquare',
  CheckCircle: 'CheckCircle2',
  CheckCircleOutlineOutlined: 'CheckCircle',
  CheckCircleOutlined: 'CheckCircle',
  CheckOutlined: 'Check',
  ChevronLeftOutlined: 'ChevronLeft',
  ChevronRight: 'ChevronRight',
  ChevronRightOutlined: 'ChevronRight',
  Clear: 'X',
  Close: 'X',
  CloseOutlined: 'X',
  CloudUploadOutlined: 'UploadCloud',
  ContentCopy: 'Copy',
  ContentCopyOutlined: 'Copy',
  Delete: 'Trash2',
  DeleteOutlineOutlined: 'Trash2',
  DeleteOutlined: 'Trash2',
  Download: 'Download',
  DraftsOutlined: 'Mail',
  EditOutlined: 'Edit3',
  EmailOutlined: 'Mail',
  ErrorOutlined: 'AlertCircle',
  EventOutlined: 'Calendar',
  Favorite: 'Heart',
  FavoriteBorderOutlined: 'Heart',
  FilterAltOutlined: 'Filter',
  FilterList: 'ListFilter',
  HomeOutlined: 'Home',
  ImageOutlined: 'Image',
  InfoOutlined: 'Info',
  InventoryOutlined: 'Package',
  KeyboardArrowDown: 'ChevronDown',
  KeyboardArrowUp: 'ChevronUp',
  LocalMallOutlined: 'ShoppingBag',
  LocalOffer: 'Tag',
  LocalShipping: 'Truck',
  LocalShippingOutlined: 'Truck',
  LocationCityOutlined: 'Building2',
  LocationOnOutlined: 'MapPin',
  LockOutlined: 'Lock',
  MailOutlined: 'Mail',
  MoreVert: 'MoreVertical',
  NotificationsNoneOutlined: 'Bell',
  Palette: 'Palette',
  PaletteOutlined: 'Palette',
  PaymentOutlined: 'CreditCard',
  PendingActionsOutlined: 'Clock',
  PeopleAltOutlined: 'Users',
  PeopleOutlined: 'Users',
  PersonOutlineOutlined: 'User',
  PersonOutlined: 'User',
  PhoneOutlined: 'Phone',
  PlaceOutlined: 'MapPin',
  PrintOutlined: 'Printer',
  RateReview: 'Star',
  Refresh: 'RotateCw',
  RefreshOutlined: 'RotateCw',
  SaveOutlined: 'Save',
  Search: 'Search',
  SendOutlined: 'Send',
  ShieldOutlined: 'Shield',
  ShoppingBagOutlined: 'ShoppingBag',
  ShoppingCartOutlined: 'ShoppingCart',
  Star: 'Star',
  StarsOutlined: 'Award',
  StorefrontOutlined: 'Store',
  UploadFile: 'Upload',
  VerifiedOutlined: 'CheckCheck',
  VerifiedUserOutlined: 'UserCheck',
  Visibility: 'Eye',
  VisibilityOff: 'EyeOff',
  VisibilityOffOutlined: 'EyeOff',
  VisibilityOutlined: 'Eye',
  WarningAmber: 'AlertTriangle',
  WorkOutlineOutlined: 'Briefcase'
};

const colorMap = {
  primary: '#1565c0',
  secondary: '#9c27b0',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#0288d1',
  success: '#10b981',
  action: '#64748b',
  disabled: '#94a3b8',
};

function parseSx(sx) {
  if (!sx || typeof sx !== 'object') return {};
  const res = {};
  for (const [k, v] of Object.entries(sx)) {
    if (k === 'fontSize') {
      res.fontSize = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'mr') {
      res.marginRight = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'ml') {
      res.marginLeft = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'mt') {
      res.marginTop = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'mb') {
      res.marginBottom = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'p') {
      res.padding = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'm') {
      res.margin = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'color') {
      res.color = colorMap[v] || v;
    } else {
      res[k] = v;
    }
  }
  return res;
}

export function createIconComponent(muiName) {
  const cleanName = muiName.replace(/Icon$/, '');
  const lucideName = iconNameMap[cleanName] || iconNameMap[muiName] || 'CircleDot';
  const LucideComp = LucideIcons[lucideName] || LucideIcons.CircleDot || LucideIcons.HelpCircle;

  const IconComp = React.forwardRef(({
    fontSize,
    color,
    className = '',
    style = {},
    sx,
    size: propSize,
    ...rest
  }, ref) => {
    let size = 20;
    if (propSize) size = propSize;
    else if (fontSize === 'small') size = 16;
    else if (fontSize === 'large') size = 28;
    else if (typeof fontSize === 'number') size = fontSize;
    else if (sx && sx.fontSize) {
      size = typeof sx.fontSize === 'number' ? sx.fontSize : parseInt(sx.fontSize, 10) || 20;
    }

    const inlineStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      verticalAlign: 'middle',
      flexShrink: 0,
      ...(color && colorMap[color] ? { color: colorMap[color] } : {}),
      ...style,
      ...parseSx(sx),
    };

    return (
      <span
        ref={ref}
        className={`mui-shim-icon ${className}`}
        style={inlineStyle}
        {...rest}
      >
        <LucideComp size={size} strokeWidth={1.75} />
      </span>
    );
  });

  IconComp.displayName = `MuiShimIcon_${cleanName}`;
  return IconComp;
}

const iconCache = new Map();

export function getIcon(name) {
  if (!iconCache.has(name)) {
    iconCache.set(name, createIconComponent(name));
  }
  return iconCache.get(name);
}

// Named exports for every known icon
export const AccessTime = getIcon('AccessTime');
export const Add = getIcon('Add');
export const AddCircleOutlined = getIcon('AddCircleOutlined');
export const AddOutlined = getIcon('AddOutlined');
export const AddPhotoAlternateOutlined = getIcon('AddPhotoAlternateOutlined');
export const AdminPanelSettingsOutlined = getIcon('AdminPanelSettingsOutlined');
export const ArrowBack = getIcon('ArrowBack');
export const ArrowForwardIos = getIcon('ArrowForwardIos');
export const ArrowForwardOutlined = getIcon('ArrowForwardOutlined');
export const AssignmentIndOutlined = getIcon('AssignmentIndOutlined');
export const BugReport = getIcon('BugReport');
export const CancelOutlined = getIcon('CancelOutlined');
export const Check = getIcon('Check');
export const CheckBoxOutlined = getIcon('CheckBoxOutlined');
export const CheckCircle = getIcon('CheckCircle');
export const CheckCircleOutlineOutlined = getIcon('CheckCircleOutlineOutlined');
export const CheckCircleOutlined = getIcon('CheckCircleOutlined');
export const CheckOutlined = getIcon('CheckOutlined');
export const ChevronLeftOutlined = getIcon('ChevronLeftOutlined');
export const ChevronRight = getIcon('ChevronRight');
export const ChevronRightOutlined = getIcon('ChevronRightOutlined');
export const Clear = getIcon('Clear');
export const Close = getIcon('Close');
export const CloseOutlined = getIcon('CloseOutlined');
export const CloudUploadOutlined = getIcon('CloudUploadOutlined');
export const ContentCopy = getIcon('ContentCopy');
export const ContentCopyOutlined = getIcon('ContentCopyOutlined');
export const DeleteOutlineOutlined = getIcon('DeleteOutlineOutlined');
export const DeleteOutlined = getIcon('DeleteOutlined');
export const Download = getIcon('Download');
export const DraftsOutlined = getIcon('DraftsOutlined');
export const EditOutlined = getIcon('EditOutlined');
export const EmailOutlined = getIcon('EmailOutlined');
export const ErrorOutlined = getIcon('ErrorOutlined');
export const EventOutlined = getIcon('EventOutlined');
export const Favorite = getIcon('Favorite');
export const FavoriteBorderOutlined = getIcon('FavoriteBorderOutlined');
export const FilterAltOutlined = getIcon('FilterAltOutlined');
export const FilterList = getIcon('FilterList');
export const HomeOutlined = getIcon('HomeOutlined');
export const ImageOutlined = getIcon('ImageOutlined');
export const InfoOutlined = getIcon('InfoOutlined');
export const InventoryOutlined = getIcon('InventoryOutlined');
export const KeyboardArrowDown = getIcon('KeyboardArrowDown');
export const KeyboardArrowUp = getIcon('KeyboardArrowUp');
export const LocalMallOutlined = getIcon('LocalMallOutlined');
export const LocalOffer = getIcon('LocalOffer');
export const LocalShipping = getIcon('LocalShipping');
export const LocalShippingOutlined = getIcon('LocalShippingOutlined');
export const LocationCityOutlined = getIcon('LocationCityOutlined');
export const LocationOnOutlined = getIcon('LocationOnOutlined');
export const LockOutlined = getIcon('LockOutlined');
export const MailOutlined = getIcon('MailOutlined');
export const MoreVert = getIcon('MoreVert');
export const NotificationsNoneOutlined = getIcon('NotificationsNoneOutlined');
export const Palette = getIcon('Palette');
export const PaletteOutlined = getIcon('PaletteOutlined');
export const PaymentOutlined = getIcon('PaymentOutlined');
export const PendingActionsOutlined = getIcon('PendingActionsOutlined');
export const PeopleAltOutlined = getIcon('PeopleAltOutlined');
export const PeopleOutlined = getIcon('PeopleOutlined');
export const PersonOutlineOutlined = getIcon('PersonOutlineOutlined');
export const PersonOutlined = getIcon('PersonOutlined');
export const PhoneOutlined = getIcon('PhoneOutlined');
export const PlaceOutlined = getIcon('PlaceOutlined');
export const PrintOutlined = getIcon('PrintOutlined');
export const RateReview = getIcon('RateReview');
export const Refresh = getIcon('Refresh');
export const RefreshOutlined = getIcon('RefreshOutlined');
export const SaveOutlined = getIcon('SaveOutlined');
export const Search = getIcon('Search');
export const SendOutlined = getIcon('SendOutlined');
export const ShieldOutlined = getIcon('ShieldOutlined');
export const ShoppingBagOutlined = getIcon('ShoppingBagOutlined');
export const ShoppingCartOutlined = getIcon('ShoppingCartOutlined');
export const Star = getIcon('Star');
export const StarsOutlined = getIcon('StarsOutlined');
export const StorefrontOutlined = getIcon('StorefrontOutlined');
export const UploadFile = getIcon('UploadFile');
export const VerifiedOutlined = getIcon('VerifiedOutlined');
export const VerifiedUserOutlined = getIcon('VerifiedUserOutlined');
export const Visibility = getIcon('Visibility');
export const VisibilityOff = getIcon('VisibilityOff');
export const VisibilityOffOutlined = getIcon('VisibilityOffOutlined');
export const VisibilityOutlined = getIcon('VisibilityOutlined');
export const WarningAmber = getIcon('WarningAmber');
export const WorkOutlineOutlined = getIcon('WorkOutlineOutlined');

export default new Proxy({}, {
  get: (_, prop) => getIcon(prop),
});
