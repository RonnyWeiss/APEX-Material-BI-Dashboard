prompt --application/deployment/definition
begin
--   Manifest
--     INSTALL: 55310
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_install(
 p_id=>wwv_flow_api.id(65493378393537165408)
,p_deinstall_script_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DROP TABLE T_DASHBOARD_ITEMS CASCADE CONSTRAINTS;',
'DROP TABLE T_DASHBOARD_ITEM_TYPES CASCADE CONSTRAINTS;',
'DROP PACKAGE PKG_DASHBOARD_ITEM_DATA;',
'DROP PACKAGE PKG_DASHBOARD_MGMT;'))
,p_required_free_kb=>100
,p_required_sys_privs=>'CREATE PROCEDURE:CREATE TABLE:CREATE TRIGGER:CREATE VIEW'
);
wwv_flow_api.component_end;
end;
/
