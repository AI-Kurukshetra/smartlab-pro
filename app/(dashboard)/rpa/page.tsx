"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function RpaPage(){return <GenericCrudPage title="RPA Jobs" subtitle="Automation jobs for repetitive LIS operations." endpoint="/api/v1/rpa" fields={[{name:"name",label:"Job Name",required:true},{name:"notes",label:"Runbook"}]}/>;}
