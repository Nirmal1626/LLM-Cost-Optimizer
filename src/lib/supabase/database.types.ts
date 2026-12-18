export type Json=
 | string
 | number
 | boolean
 | null
 | { [key:string]:Json|undefined }
 | Json[];

export type Database={
 public:{
  Tables:{
   reports:{
    Row:{id:string;lines:Json;created_at:string;user_id:string|null};
    Insert:{id:string;lines:Json;created_at?:string;user_id?:string|null};
    Update:{id?:string;lines?:Json;created_at?:string;user_id?:string|null};
    Relationships:[];
   };
   leads:{
    Row:{id:number;email:string;company:string|null;role:string|null;spend_band:string|null;report_id:string;report_consent:boolean;created_at:string};
    Insert:{id?:number;email:string;company?:string|null;role?:string|null;spend_band?:string|null;report_id:string;report_consent?:boolean;created_at?:string};
    Update:{id?:number;email?:string;company?:string|null;role?:string|null;spend_band?:string|null;report_id?:string;report_consent?:boolean;created_at?:string};
    Relationships:[];
   };
   todos:{
    Row:{id:number;title:string};
    Insert:{id?:number;title:string};
    Update:{id?:number;title?:string};
    Relationships:[];
   };
  };
  Views:Record<string,never>;
  Functions:Record<string,never>;
  Enums:Record<string,never>;
  CompositeTypes:Record<string,never>;
 };
};
