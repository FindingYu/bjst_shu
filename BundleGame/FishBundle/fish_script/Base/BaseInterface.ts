import { IMessage } from "./BaseStruct"

/**
 * 消息处理器接口
 */
export interface IHandler {
    /**
     * 处理消息
     */
    handle(msg: IMessage): void;
}


// ----------------------- dispatcher ---------------------
export interface IDispatcher {
    on(name: string, func: Function, thiz?: any): void;
    off(name: string, func: Function, thiz?: any): void;
    emit(name: string, ...args: any[]): void;
}


export type AudioClip = any;
export type AudioId = number;
export const INVALID_AUDIO_ID: any = undefined;

export interface IPluginAudioEngine {
    playMusic(clip: AudioClip, isLoop?: boolean): AudioId;
    stopMusic(): void;
    playEffect(clip: AudioClip, isLoop?: boolean): AudioId;
    stopEffect(id: AudioId): void;
    stopAllEffect(): void;
    setMusicVolume(volume: number): void;
}