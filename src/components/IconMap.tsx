import {
  Camera,
  Clapperboard,
  Compass,
  Film,
  Frame,
  Globe,
  Image as ImageIcon,
  Layers,
  Layout,
  Monitor,
  Palette,
  PenTool,
  Smartphone,
  Sparkles,
  Video,
  Zap,
} from 'lucide-react';

export const ICON_OPTIONS = [
  'Film',
  'Palette',
  'Frame',
  'Image',
  'Layout',
  'Globe',
  'Clapperboard',
  'Layers',
  'Video',
  'PenTool',
  'Smartphone',
  'Monitor',
  'Camera',
  'Compass',
  'Zap',
  'Sparkles',
] as const;

export function PortfolioIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Film':
      return <Film className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Frame':
      return <Frame className={className} />;
    case 'Image':
      return <ImageIcon className={className} />;
    case 'Layout':
      return <Layout className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Clapperboard':
      return <Clapperboard className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Video':
      return <Video className={className} />;
    case 'PenTool':
      return <PenTool className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Monitor':
      return <Monitor className={className} />;
    case 'Camera':
      return <Camera className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    default:
      return <Layers className={className} />;
  }
}
