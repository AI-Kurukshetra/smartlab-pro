"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function CollaborationPage(){return <GenericCrudPage title="Collaboration Hub" subtitle="Real-time collaboration records for lab teams." endpoint="/api/v1/collaboration" fields={[{name:"name",label:"Thread Name",required:true},{name:"notes",label:"Notes"}]}/>;}
