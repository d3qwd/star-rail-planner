// Asset declarations for TypeScript
declare module '*.png' {
  const value: any;
  export default value;
}

declare module '*.jpg' {
  const value: any;
  export default value;
}

declare module '*.jpeg' {
  const value: any;
  export default value;
}

declare module '*.gif' {
  const value: any;
  export default value;
}

declare module '*.webp' {
  const value: any;
  export default value;
}

declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

declare module '*.mp3' {
  const value: any;
  export default value;
}

declare module '*.wav' {
  const value: any;
  export default value;
}

declare module '*.ogg' {
  const value: any;
  export default value;
}

declare module '*.m4a' {
  const value: any;
  export default value;
}

declare module '*.ttf' {
  const value: any;
  export default value;
}

declare module '*.otf' {
  const value: any;
  export default value;
}

// JSON modules
declare module '*.json' {
  const value: any;
  export default value;
}

// CSS modules for NativeWind
declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}