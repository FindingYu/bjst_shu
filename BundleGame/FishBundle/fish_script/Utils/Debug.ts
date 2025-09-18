import { enabledLog } from "./Global";

export enum EFlags {
    None = 0,
    All = 0xffffffff,
}

let flags: EFlags = EFlags.All;

function checkFlags(): boolean {

    return true;
}

function createDebug(func: Function) {

    return (msg: string, ...args: any) => {
        if (enabledLog && checkFlags()) {
            if (args && args.length >= 1 && (args[0] == "keyDown" || args[0] == "keyUp"))
                return;
            func(`${msg}`, ...args);
        }
    }

}

export const trace = createDebug(console.trace);
export const debug = createDebug(console.log);
export const warn = createDebug(console.warn);
export const error = createDebug(console.error);


export function open(v: EFlags): void {
    flags |= v;
}

export function close(v: EFlags): void {
    flags &= ~v;
}