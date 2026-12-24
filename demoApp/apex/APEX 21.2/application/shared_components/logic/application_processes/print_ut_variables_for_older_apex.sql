prompt --application/shared_components/logic/application_processes/print_ut_variables_for_older_apex
begin
--   Manifest
--     APPLICATION PROCESS: Print UT Variables for older APEX
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_flow_process(
 p_id=>wwv_flow_api.id(92823282051347413)
,p_process_sequence=>1
,p_process_point=>'AFTER_FOOTER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Print UT Variables for older APEX'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'apex_util.prn(',
'p_escape => false,',
'p_clob => to_clob(''<style>:root {',
unistr('/* Iris chart palette (APEX 26.2, from the official Iris theme css) \2014'),
'    --u-color-N are the primary multi-series chart colors, adjustable',
'    via Theme Roller in APEX. When running outside APEX these serve',
'    as the defaults. */',
'--u-color-1: #245d63;',
'--u-color-1-contrast: #fff;',
'--u-color-2: #de7f11;',
'--u-color-2-contrast: #fff;',
'--u-color-3: #5fb9b5;',
'--u-color-3-contrast: #000;',
'--u-color-4: #4e4137;',
'--u-color-4-contrast: #fff;',
'--u-color-5: #a0c98c;',
'--u-color-5-contrast: #000;',
'--u-color-6: #b47282;',
'--u-color-6-contrast: #fff;',
'--u-color-7: #83401e;',
'--u-color-7-contrast: #fff;',
'--u-color-8: #9e7fcc;',
'--u-color-8-contrast: #fff;',
'--u-color-9: #fbc26a;',
'--u-color-9-contrast: #000;',
'--u-color-10: #58316e;',
'--u-color-10-contrast: #fff;',
'}',
'.t-Button--small {',
'  --a-button-font-size: var(--u-font-size-xs, .75rem);',
'  --a-button-line-height: var(--u-line-height-xs, 1rem);',
'  --a-button-padding-y: var(--u-space-1, .25rem);',
'  --a-button-padding-x: var(--u-space-2, .5rem);',
'  --a-button-icon-size: var(--u-size-12, .75rem);',
'  min-inline-size: 0;',
'  font-size: var(--a-button-font-size,var(--u-font-size-xs,.75rem));',
'  line-height: var(--a-button-line-height,var(--u-line-height-xs,1rem));',
'  padding-block: calc(var(--a-button-padding-y, var(--u-space-2, .5rem)) - var(--a-button-border-width, 1px));',
'  padding-inline: calc(var(--a-button-padding-x, var(--u-space-3, .75rem)) - var(--a-button-border-width, 1px));',
'}</style>'')',
');'))
,p_process_clob_language=>'PLSQL'
,p_process_when=>'wwv_flow_api.c_current < 20241130'
,p_process_when_type=>'EXPRESSION'
,p_process_when2=>'PLSQL'
);
wwv_flow_api.component_end;
end;
/
