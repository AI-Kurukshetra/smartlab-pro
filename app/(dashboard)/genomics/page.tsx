"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function GenomicsPage(){return <GenericCrudPage title="Genomics Pipeline" subtitle="Sequencing and variant annotation pipeline runs." endpoint="/api/v1/genomics" fields={[{name:"name",label:"Run Name",required:true},{name:"notes",label:"Variant Notes"}]}/>;}
