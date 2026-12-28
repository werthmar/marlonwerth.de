import { isSoftwareRenderer } from './softwareWebgl';

describe('isSoftwareRenderer', () => {
    it.each([
        'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
        'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)',
        'llvmpipe (LLVM 15.0.7, 256 bits)',
        'Apple Software Renderer',
    ])('recognises %s', (name) => expect(isSoftwareRenderer(name)).toBe(true));

    it.each([
        'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)',
        'ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)',
        'Adreno (TM) 650',
    ])('lets %s through', (name) =>
        expect(isSoftwareRenderer(name)).toBe(false)
    );
});
