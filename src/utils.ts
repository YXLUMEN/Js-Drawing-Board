export function deepFreeze<T>(obj: T, seen = new WeakSet()): Readonly<T> {
    if (obj === null || typeof obj !== 'object') return obj;
    if (seen.has(obj)) return obj;
    seen.add(obj);

    if (obj instanceof Map) {
        for (const [k, v] of obj) {
            deepFreeze(k as any, seen);
            deepFreeze(v as any, seen);
        }
    } else if (obj instanceof Set) {
        for (const v of obj) {
            deepFreeze(v as any, seen);
        }
    } else {
        for (const key of Reflect.ownKeys(obj)) {
            // @ts-ignore
            const value = obj[key];
            if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
                deepFreeze(value, seen);
            }
        }
    }

    return Object.freeze(obj);
}

export function createClean<T>(obj: T): T {
    return Object.assign(Object.create(null), obj);
}

export function config<T>(obj: T): T {
    return deepFreeze(createClean(obj));
}

export function status<T>(obj: T): T {
    return Object.seal(createClean(obj));
}

export function throttleTimeOut<T extends (...args: any[]) => any>(func: T, wait: number = 200) {
    let timer: number | null = null;
    return function (...args: Parameters<T>) {
        if (timer) return;
        // @ts-ignore
        func.apply(this, args);
        timer = setTimeout((): any => timer = null, wait);
    }
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait = 50, immediate = false) {
    let timer: number | null = null;
    return function (...args: Parameters<T>) {
        if (immediate) wait = 0;
        if (timer) clearTimeout(timer);
        // @ts-ignore
        timer = setTimeout(() => func.apply(this, args), wait);
    }
}

export function hexToRGBA(hex: string, alpha = 1) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    const a = hex.length === 8 ? parseInt(hex.slice(7, 9), 16) : alpha;

    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function rgbaToHex(r: number, g: number, b: number, a = 1) {
    // 将每个颜色值转换为两位的十六进制字符串
    const toHex = (value: number) => {
        const hex = value.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };

    // 将 alpha 值转换为 0-255 范围内的整数
    const alpha = Math.round(a * 255);

    // 组合所有的十六进制值
    return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(alpha)}`;
}