"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function BlockchainPage(){return <GenericCrudPage title="Blockchain Integrity" subtitle="Result integrity entries and chain verification logs." endpoint="/api/v1/blockchain" fields={[{name:"name",label:"Entry Name",required:true},{name:"notes",label:"Hash/Notes"}]}/>;}
