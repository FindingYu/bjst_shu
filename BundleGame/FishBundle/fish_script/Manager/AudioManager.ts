import { AUDIO_DEFINE } from "../Data/GlobalAudioDefine";
import { BUNDLE_AUDIO, SqlUtil_Key } from "../Data/GlobalDefine";
import { SqlUtil } from "../Utils/Encrypt/SqlUtil";
import { BundleMgr } from "./BundleManager";

export default class AudioManager {
    static singleInstance: AudioManager = null;
    static getInstance(): AudioManager {
        if (AudioManager.singleInstance == null) {
            AudioManager.singleInstance = new AudioManager();
        }
        return AudioManager.singleInstance;
    }

    soundMute: boolean = false;
    effctMute: boolean = false;

    _defaultBtnAudio: cc.AudioClip = null;

    effects: cc.AudioClip[] = [];

    effectsClip: Map<string,cc.AudioClip> = new Map<string,cc.AudioClip>();

    _currentMusicId: number = -1;

    isOpenMusic = 1;
    isOpenSound = 1;

    constructor() {
        this.clear()
    }

    clear(){
        this.effects.length = 0;
        this.effectsClip.clear();
        this.stopAll();
    }

    switchEffctMute(soundMute: boolean) {
        this.soundMute = soundMute;
    }

    switchSoundMute(effctMute: boolean) {
        this.effctMute = effctMute;
    }

    setDefaultBtnAudio(path: string) {
        window["AssetsUtil"].loadBundleSound("FishBundle", path, function(audioclip: cc.AudioClip){
            this._defaultBtnAudio = audioclip;
        }.bind(this));
    }

    playDefaultBtnAudio(volume: number = 1) {
        this.playEffect(this._defaultBtnAudio, false, false)
    }

    setEffectsVolume(volume: number = 1) {
        if(this.isOpenSound == 1){
            let _volume:number = Number(volume);
            if(volume == null){
                _volume = SqlUtil.get(SqlUtil_Key.SOUND_VOLUME_KEY);
                if(!_volume){
                    _volume = AUDIO_DEFINE.BG_SOUND_VOLUM;
                }
            }
            cc.audioEngine.setEffectsVolume(_volume);
            if (_volume === 0) {
                // this.stopEffect()
            }
        }else{
            cc.audioEngine.setEffectsVolume(0);
        }
    }

    setMusicVolume(volume: number = 1) {
        // cc.audioEngine.getMaxAudioInstance();
        if(this.isOpenMusic == 1){
            let _volume:number = Number(volume);
            if(volume == null){
                _volume = SqlUtil.get(SqlUtil_Key.MUSIC_VOLUME_KEY);
                if(!_volume){
                    _volume = AUDIO_DEFINE.BG_MUSIC_VOLUM;
                }
            }
            cc.audioEngine.setMusicVolume(_volume);
            if (_volume === 0) {
                // this.stopMusic();
            }
        }else{
            cc.audioEngine.setMusicVolume(0);
        }
    }

    stopMusic() {
        cc.audioEngine.stopMusic();
    }
    
    stopEffect(audioId:number) {
        cc.audioEngine.stopEffect(audioId);
    }

    stopAll(){
        cc.audioEngine.stopAll();
    }

    pauseMusic() {
        cc.audioEngine.pauseMusic();
    }

    resumeMusic() {
        cc.audioEngine.resumeMusic();
    }


    resumeAll(){
        cc.audioEngine.resumeAll();
    }

    pauseAll(){
        cc.audioEngine.pauseAll();
    }
    
    playMusic(audioclip: cc.AudioClip, loop: boolean):number{
        this.stopMusic();
        this._currentMusicId = cc.audioEngine.playMusic(audioclip, loop);
        cc.audioEngine.setFinishCallback(this._currentMusicId , () =>{
            this._currentMusicId = -1;
        });
        return this._currentMusicId;
    }

    playMusicSync(path: string, loop: boolean):Promise<number> {
        return new Promise<number>((resolve, reject) => {
            window["AssetsUtil"].loadBundleSound("FishBundle", path, function(audioclip: cc.AudioClip){
                resolve(this.playMusic(audioclip, loop));
            }.bind(this));
        })
    }
    
    playEffect(audioclip: cc.AudioClip, immediately: boolean,loop:boolean = false,fishCallBack:Function = null):number{
        if (immediately) {
            return this._playEffect(audioclip,loop,fishCallBack);
        }
        this.effects.push(audioclip);
        return this._playEffect();
    }

    playEffectSync(path: string, immediately: boolean,loop:boolean = false,fishCallBack:Function = null):Promise<number> {
        //海外渠道不播放人声音效
        if(!path) return;
        
        if(cc.sys.language != "zh" && ( path.indexOf("Hall/Guidance") != -1 ||
              path.indexOf("Fish/KillFish") != -1 ||
              path.indexOf("kuaidianla") != -1 )){
            return Promise.resolve(0)
        }
        
        if(this.effectsClip.has(path)){
            return Promise.resolve(this.playEffect(this.effectsClip.get(path), immediately, loop,fishCallBack))
        }
        return new Promise<number>((resolve, reject) => {
            window["AssetsUtil"].loadBundleSound("FishBundle", path, function(audioclip: cc.AudioClip){
                this.effectsClip.set(path,audioclip);
                resolve(this.playEffect(audioclip, immediately, loop,fishCallBack))
            }.bind(this));
        })
        
    }

    _playEffect(audioclip: cc.AudioClip = null,loop:boolean = false,fishCallBack:Function = null):number {
        if (audioclip) {
            return this._play(audioclip,loop,fishCallBack);;
        }
        let audioclipObject = this.effects.shift();
        if (!audioclipObject) {
            return;
        }
        return this._play(audioclipObject,loop,fishCallBack);
    }

    _play(audioclip: cc.AudioClip,loop:boolean = false,fishCallBack:Function = null):number{
        let audioId = cc.audioEngine.playEffect(audioclip,loop);
        cc.audioEngine.setFinishCallback(audioId, () =>{
            if(!loop){
                this.stopEffect(audioId);
            }
            
            if(fishCallBack){
                fishCallBack(audioId);
            }
            this._playEffect();
        });
        return audioId;
    }
}