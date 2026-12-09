import {
  CakeIcon,
  ParkingIcon,
  PlugIcon,
  SnowflakeIcon,
  SunIcon,
  TakeawayIcon,
  WifiIcon,
} from './icons.jsx';

const ICONS = {
  wifi: WifiIcon,
  plug: PlugIcon,
  snow: SnowflakeIcon,
  parking: ParkingIcon,
  sun: SunIcon,
  bag: TakeawayIcon,
  cake: CakeIcon,
};

/** Hiển thị icon tiện ích theo khoá trong `SITE.amenities`. */
export default function AmenityIcon({ name, className }) {
  const Icon = ICONS[name];
  return Icon ? <Icon className={className} /> : null;
}
