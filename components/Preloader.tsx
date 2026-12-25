"use client";
import {useEffect,useState} from "react";
import {Logo} from "@/components/Logo";
export function Preloader(){const [gone,setGone]=useState(false);useEffect(()=>{const t=setTimeout(()=>setGone(true),650);return()=>clearTimeout(t)},[]);if(gone)return null;return <div aria-hidden className="preloader"><div className="preloader-logo"><Logo tagline={false}/><span className="preloader-bar"/></div></div>}
