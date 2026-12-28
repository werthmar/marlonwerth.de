const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|software/i;

/** Whether a WebGL renderer string names a processor standing in for a GPU. */
export const isSoftwareRenderer = (renderer: string) => SOFTWARE.test(renderer);

/**
 * Without a GPU (a virtual machine, a remote desktop) the browser compiles the
 * liquid glass shaders on the main thread and the page freezes for seconds.
 * Refuse WebGL2 there, so the glass keeps its plain CSS look. The glass files
 * are vendored and create their own context, hence the patch on the prototype.
 */
export function refuseSoftwareWebgl() {
    if (typeof HTMLCanvasElement === 'undefined') return;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        options?: unknown
    ) {
        const context = original.call(this, type, options);
        if (type !== 'webgl2' || !context) return context;
        const gl = context as WebGL2RenderingContext;
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = gl.getParameter(
            info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER
        );
        if (!isSoftwareRenderer(String(renderer))) return context;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return null;
    } as typeof original;
}
