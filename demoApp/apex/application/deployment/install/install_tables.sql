prompt --application/deployment/install/install_tables
begin
--   Manifest
--     INSTALL: INSTALL-TABLES
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_install_script(
 p_id=>wwv_flow_api.id(65493582368456170581)
,p_install_id=>wwv_flow_api.id(65493378393537165408)
,p_name=>'TABLES'
,p_sequence=>10
,p_script_type=>'INSTALL'
,p_script_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'CREATE TABLE "T_DASHBOARD_ITEM_TYPES" ',
'   (	"TYPE_ID" VARCHAR2(100), ',
'	"TITLE" VARCHAR2(200), ',
'	"DESCRIPTION" VARCHAR2(1000), ',
'	"ICON" VARCHAR2(50) NOT NULL ENABLE, ',
'	"DEFAULT_WIDTH" NUMBER NOT NULL ENABLE, ',
'	"DEFAULT_HEIGHT" NUMBER NOT NULL ENABLE, ',
'	 CONSTRAINT "T_DASHBOARD_ITEM_TYPES_PK" PRIMARY KEY ("TYPE_ID")',
'  USING INDEX  ENABLE',
'   ) ;',
'',
'CREATE TABLE "T_DASHBOARD_ITEMS" ',
'   (	"ITEM_IDENT" NUMBER GENERATED ALWAYS AS IDENTITY MINVALUE 1 MAXVALUE 9999999999999999999999999999 INCREMENT BY 1 START WITH 1 CACHE 20 NOORDER  NOCYCLE  NOKEEP  NOT NULL ENABLE, ',
'	"DASHBOARD_IDENT" NUMBER NOT NULL ENABLE, ',
'	"ITEM_TITLE" VARCHAR2(200), ',
'	"ITEM_WIDTH" NUMBER NOT NULL ENABLE, ',
'	"ITEM_HEIGHT" NUMBER NOT NULL ENABLE, ',
'	"ITEM_ORDER_NUMBER" NUMBER, ',
'	"TYPE_ID" VARCHAR2(50) NOT NULL ENABLE, ',
'	"ATTRIBUTE_01_C" CLOB, ',
'	"ATTRIBUTE_01" VARCHAR2(4000 CHAR), ',
'	"ATTRIBUTE_02" VARCHAR2(4000 CHAR), ',
'	"ATTRIBUTE_03" VARCHAR2(4000 CHAR), ',
'	"ATTRIBUTE_04" VARCHAR2(4000 CHAR), ',
'	"ATTRIBUTE_05" VARCHAR2(4000 CHAR), ',
'	 CONSTRAINT "T_DASHBOARD_ITEMS_PK" PRIMARY KEY ("ITEM_IDENT")',
'  USING INDEX  ENABLE',
'   ) ;',
'',
'ALTER TABLE "T_DASHBOARD_ITEMS" ADD CONSTRAINT "T_DASHBOARD_ITEMS_CON" FOREIGN KEY ("TYPE_ID")',
'	  REFERENCES "T_DASHBOARD_ITEM_TYPES" ("TYPE_ID") ENABLE;',
'',
''))
);
wwv_flow_api.create_install_object(
 p_id=>wwv_flow_api.id(65493582401078170586)
,p_script_id=>wwv_flow_api.id(65493582368456170581)
,p_object_owner=>'#OWNER#'
,p_object_type=>'TABLE'
,p_object_name=>'T_DASHBOARD_ITEMS'
,p_last_updated_by=>'RONNYWEISS@OUTLOOK.COM'
,p_last_updated_on=>to_date('20200930201621','YYYYMMDDHH24MISS')
,p_created_by=>'RONNYWEISS@OUTLOOK.COM'
,p_created_on=>to_date('20200930201621','YYYYMMDDHH24MISS')
);
wwv_flow_api.create_install_object(
 p_id=>wwv_flow_api.id(23993762572929837693)
,p_script_id=>wwv_flow_api.id(65493582368456170581)
,p_object_owner=>'#OWNER#'
,p_object_type=>'TABLE'
,p_object_name=>'T_DASHBOARD_ITEM_TYPES'
,p_last_updated_by=>'RONNYWEISS@OUTLOOK.COM'
,p_last_updated_on=>to_date('20201014182949','YYYYMMDDHH24MISS')
,p_created_by=>'RONNYWEISS@OUTLOOK.COM'
,p_created_on=>to_date('20201014182949','YYYYMMDDHH24MISS')
);
wwv_flow_api.component_end;
end;
/
