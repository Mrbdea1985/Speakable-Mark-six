import { useState } from "react";
import { Mic, MicOff } from "lucide-react";

export default function VoiceButton({disabled=false,onTranscript}) {
  const [listening,setListening]=useState(false),[error,setError]=useState("");
  const start=()=>{
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){setError("Voice input isn't supported in this browser. You can type instead.");return;}
    const recognition=new Speech();recognition.lang="en-US";recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onstart=()=>{setListening(true);setError("");};
    recognition.onend=()=>setListening(false);
    recognition.onerror=()=>{setListening(false);setError("Couldn't capture speech. Try again or type your request.");};
    recognition.onresult=(event)=>{const text=event.results?.[0]?.[0]?.transcript;if(text)onTranscript?.(text);};
    recognition.start();
  };
  return <div className="flex items-center gap-2"><button type="button" disabled={disabled||listening} onClick={start} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-xs font-medium text-foreground disabled:opacity-50">{listening?<MicOff size={14}/>:<Mic size={14}/>} {listening?"Listening…":"Speak"}</button>{error&&<span className="text-xs text-destructive">{error}</span>}</div>;
}
