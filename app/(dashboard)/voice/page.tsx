"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function VoicePage(){return <GenericCrudPage title="Voice Commands" subtitle="Hands-free command sessions and recognition logs." endpoint="/api/v1/voice" fields={[{name:"name",label:"Command Name",required:true},{name:"notes",label:"Transcript"}]}/>;}
