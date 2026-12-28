export {};

// Used by the vendored liquid-glass files; missing from TypeScript 5's DOM types.
declare global {
    interface CSSStyleDeclaration {
        boxDecorationBreak: string;
    }
}
