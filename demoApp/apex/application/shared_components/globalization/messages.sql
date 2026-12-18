prompt --application/shared_components/globalization/messages
begin
--   Manifest
--     MESSAGES: 55310
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
null;
wwv_flow_api.component_end;
end;
/
begin
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_message(
 p_id=>wwv_flow_api.id(92905202568587323)
,p_name=>'APEX.DATEPICKER.TODAY'
,p_message_text=>'Today'
,p_is_js_message=>true
);
null;
wwv_flow_api.component_end;
end;
/
begin
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_message(
 p_id=>wwv_flow_api.id(92906052624595448)
,p_name=>'BIDA.HEATMAP_DESCRIPTION'
,p_message_text=>'Calendar heatmap of daily values, last 12 months'
,p_is_js_message=>true
);
wwv_flow_api.create_message(
 p_id=>wwv_flow_api.id(92905487152592016)
,p_name=>'BIDA.LINK_SUFFIX'
,p_message_text=>' link'
,p_is_js_message=>true
);
wwv_flow_api.create_message(
 p_id=>wwv_flow_api.id(92906290286596424)
,p_name=>'BIDA.MAP_POINT'
,p_message_text=>'Map point'
,p_is_js_message=>true
);
wwv_flow_api.create_message(
 p_id=>wwv_flow_api.id(92905658589593159)
,p_name=>'BIDA.SCROLLABLE_CONTENT'
,p_message_text=>'Scrollable content, use the arrow keys to scroll'
,p_is_js_message=>true
);
wwv_flow_api.create_message(
 p_id=>wwv_flow_api.id(92905807848594341)
,p_name=>'BIDA.WORLD_MAP'
,p_message_text=>'World map'
,p_is_js_message=>true
);
wwv_flow_api.component_end;
end;
/
