import 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      span: {
        className?: string;
        style?: unknown;
        children?: import('react').ReactNode;
      };
    }
  }
}
