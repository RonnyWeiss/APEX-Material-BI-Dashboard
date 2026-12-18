prompt --application/pages/page_00001
begin
--   Manifest
--     PAGE: 00001
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_page(
 p_id=>1
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'Home'
,p_alias=>'HOME'
,p_step_title=>'Material BI Dashboard Demo'
,p_autocomplete_on_off=>'OFF'
,p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(
'.t-Footer {',
' display:none;',
'}'))
,p_page_template_options=>'#DEFAULT#'
,p_last_updated_by=>'RONNY'
,p_last_upd_yyyymmddhh24miss=>'20261218092505'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(26480805404841220244)
,p_plug_name=>'Items'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169201102586891861)
,p_plug_display_sequence=>50
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_plug_display_condition_type=>'EXPRESSION'
,p_plug_display_when_condition=>'UPPER(:APP_USER) = UPPER(''ronnyweiss@outlook.com'')'
,p_plug_display_when_cond2=>'PLSQL'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(65475439656729752043)
,p_plug_name=>'Dashboard'
,p_region_name=>'dashboard'
,p_region_css_classes=>'dashboard'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169201102586891861)
,p_plug_display_sequence=>40
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    PKG_DASHBOARD_MGMT.GET_DASHBOARD(',
'        P_IN_DASHBOARD_IDENT   => :P1_DASHBOARD_IDENT',
'    ) AS JSON_BLOB',
'FROM',
'    DUAL'))
,p_plug_source_type=>'PLUGIN_APEX.BI.DASHBOARD.D3'
,p_ajax_items_to_submit=>'P1_DASHBOARD_IDENT'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "colSpan": 12,',
'  "isSortable": false,',
'  "height": 400,',
'  "refresh": 0,',
'  "backColor": null,',
'  "color": null,',
'  "boxShadow": null,',
'  "optionsLink": {',
'    "backColor": null,',
'    "color": null,',
'    "icon": "fa-link"',
'  },',
'  "optionsLinkTop": {',
'    "backColor": null,',
'    "color": null,',
'    "icon": "fa-link"',
'  },',
'  "title": {',
'    "backColor": null,',
'    "color": null,',
'    "icon": null,',
'    "iconColor": null',
'  }',
'}'))
,p_attribute_02=>'A'
,p_attribute_03=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DECLARE',
'    VR_PK     NUMBER := :PK;',
'    VR_BLOB   BLOB;',
'BEGIN',
'    SELECT',
'        PKG_DASHBOARD_MGMT.GET_DASHBOARD(',
'            P_IN_DASHBOARD_IDENT   => V(',
'                ''P1_DASHBOARD_IDENT''',
'            ),',
'            P_IN_LOADING_MODE      => ''A'',',
'            P_IN_ITEM_IDENT        => VR_PK',
'        )',
'    INTO VR_BLOB',
'    FROM',
'        DUAL;',
'        ',
'/*Please ignore PLS-00382: expression is of wrong type because binding of :BLOB is not supported by current APEX PL/SQL Validator*/',
'    :RESULT := VR_BLOB;',
'END;'))
,p_attribute_04=>'inlineimagesdownload:note'
,p_attribute_05=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "gauge": {',
'    "min": 0,',
'    "max": null,',
'    "type": "sinlge",',
'    "fullCircle": false',
'  },',
'  "grid": {',
'    "x": true,',
'    "y": true',
'  },',
'  "legend": {',
'    "position": "bottom",',
'    "show": true',
'  },',
'  "padding": {',
'    "bottom": null,',
'    "left": null,',
'    "right": null,',
'    "top": null',
'  },',
'  "rotateAxis": false,',
'  "showAbsoluteValues": false,',
'  "showDataLabels": false,',
'  "showDataPoints": true,',
'  "threshold": 0.05,',
'  "tooltip": {',
'    "grouped": true,',
'    "show": true',
'  },',
'  "transitionDuration": 200,',
'  "x": {',
'    "axisHeight": 50,',
'    "label": "x Axis",',
'    "timeFormat": "%Y-%m-%dT%H:%M:%S",',
'    "type": "category",',
'    "tick": {',
'      "cutAfter": 30,',
'      "maxNumber": 25,',
'      "multiline": false,',
'      "rotation": 60,',
'      "timeFormat": "%y-%m-%d %H:%M"',
'    }',
'  },',
'  "y": {',
'    "label": "y Axis 1",',
'    "log": false,',
'    "max": null,',
'    "min": null,',
'    "unit": null,',
'    "tick": {',
'      "maxNumber": null',
'    }',
'  },',
'  "y2": {',
'    "label": "y Axis 2",',
'    "log": false,',
'    "max": null,',
'    "min": null,',
'    "unit": null,',
'    "tick": {',
'      "maxNumber": null',
'    }',
'  },',
'  "zoom": {',
'    "enabled": true,',
'    "type": "drag",',
'    "rescale": false',
'  }',
'}'))
,p_attribute_07=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DECLARE',
'    VR_FILE_NAME     VARCHAR2(200);',
'    VR_MIME_TYPE     VARCHAR2(200);',
'    VR_BINARY_FILE   BLOB;',
'    VR_PK            VARCHAR2(4000) := :PK;',
'    VR_ITEM_ID       VARCHAR2(4000) := :ITEM_ID;',
'    VR_COL_NAME      VARCHAR2(200)  := NVL(:P1_COL_NAME, ''IMG_COLLECTION'');',
'BEGIN',
'    SELECT',
'        C001,',
'        C002,',
'        BLOB001',
'    INTO',
'        VR_FILE_NAME,',
'        VR_MIME_TYPE,',
'        VR_BINARY_FILE',
'    FROM',
'        APEX_COLLECTIONS',
'    WHERE',
'        COLLECTION_NAME   = VR_COL_NAME',
'        AND C001              = VR_PK',
'        AND ROWNUM            = 1;',
'',
'    :FILE_NAME     := VR_FILE_NAME;',
'    :MIME_TYPE     := VR_MIME_TYPE;',
'     /* Please ignore PLS-00382: expression is of wrong type',
'       because binding of :BLOB is not supported by current',
'       APEX PL/SQL Validator ',
'     */',
'    :BINARY_FILE   := VR_BINARY_FILE;',
'    /* optional - set the maximum amount of time specified in the number of seconds that the downloaded file is cached by client browsers */',
'    :CACHE_TIME    := 21600;',
'EXCEPTION',
'    WHEN OTHERS THEN',
'        APEX_DEBUG.ERROR(SQLERRM);',
'        APEX_DEBUG.ERROR(DBMS_UTILITY.FORMAT_ERROR_STACK);',
'END;'))
,p_attribute_08=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "circles": {',
'    "color": null,',
'    "radius": 5,',
'    "opacity": 0.9,',
'    "opacityHover": 0.65,',
'    "shadows": false',
'  },',
'  "map": {',
'    "stroke": null,',
'    "strokeWidth": null,',
'    "color": null,',
'    "centerLongitude": 0,',
'    "centerLatitude": 0,',
'    "initialZoom": 1,',
'    "zoomEnabled": true,',
'    "shadows": true',
'  },',
'  "tour": {',
'    "enabled": true,',
'    "direction": "right",',
'    "speed": 7,',
'    "start": -30,',
'    "shadowEffect": true',
'  }',
'}'))
,p_attribute_09=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'   "header":{',
'      "background":null,',
'      "textAlign":"left",',
'      "color":null,',
'      "border":"1px solid rgba(240, 240, 240, 1)"',
'   },',
'   "cells":{',
'      "background": null,',
'      "textAlign":"left",',
'      "color":null,',
'      "border":"1px solid rgba(240, 240, 240, 1)"',
'   },',
'   "evenRow":{',
'      "background":null,',
'      "textAlign":"left",',
'      "color":null,',
'      "borderBottom":"1px solid rgba(240, 240, 240, 1)"',
'   },',
'   "oddRow":{',
'      "background":null,',
'      "textAlign":"left",',
'      "color":null,',
'      "borderBottom":"1px solid rgba(240, 240, 240, 1)"',
'   }',
'}'))
,p_attribute_10=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "label": {',
'   "labelColor": null,',
'   "labelColor2": null',
'  },',
'  "shadows": false,',
'  "hour": {',
'   "labelColor": null,',
'   "tickColor": null',
'  },',
'  "second": {',
'   "label": false,',
'   "labelColor": null,',
'   "tickColor": null',
'  },',
'  "hands": {',
'   "color": null,',
'   "coverFillColor": null,',
'   "coverStrokeColor": null,',
'   "coverSize": 2',
'  },',
'  "circle": {',
'   "color": null,',
'   "width": 3,',
'   "fillColor": null',
'  }',
' }'))
,p_attribute_12=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "eventLimitPerDay": 2,',
'  "viewType": "dayGridMonth",',
'  "displayTime": true,',
'  "hours12": false,',
'  "timeGridStartTime": "06:00:00"',
'}'))
,p_attribute_13=>'Error occured'
,p_attribute_14=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DECLARE',
'    VR_ITEM_ID   VARCHAR2(4000) := :ITEM_ID;',
'    VR_CLOB      CLOB := :CLOB;',
'BEGIN',
'    UPDATE T_DASHBOARD_ITEMS',
'    SET',
'        ATTRIBUTE_01_C = VR_CLOB',
'    WHERE',
'        ITEM_IDENT = TO_NUMBER(VR_ITEM_ID);',
'',
'EXCEPTION',
'    WHEN OTHERS THEN',
'        APEX_DEBUG.ERROR(SQLERRM);',
'        APEX_DEBUG.ERROR(DBMS_UTILITY.FORMAT_ERROR_STACK);',
'END;'))
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(65475439914551752046)
,p_plug_name=>'Buttons'
,p_region_template_options=>'#DEFAULT#:t-ButtonRegion--noPadding:t-ButtonRegion--noUI'
,p_plug_template=>wwv_flow_api.id(64169202117904891861)
,p_plug_display_sequence=>20
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_new_grid_row=>false
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(25648618469829817143)
,p_button_sequence=>40
,p_button_plug_id=>wwv_flow_api.id(65475439914551752046)
,p_button_name=>'REFRESH'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight:t-Button--gapRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Refresh'
,p_button_position=>'CREATE'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-refresh'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(65475440084682752047)
,p_button_sequence=>50
,p_button_plug_id=>wwv_flow_api.id(65475439914551752046)
,p_button_name=>'ADD_ITEM'
,p_button_action=>'REDIRECT_PAGE'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Add new Item'
,p_button_position=>'CREATE'
,p_button_redirect_url=>'f?p=&APP_ID.:2:&SESSION.::&DEBUG.:2:P2_DASHBOARD_IDENT:&P1_DASHBOARD_IDENT.'
,p_icon_css_classes=>'fa-plus fa-anim-vertical-shake'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(26106860090760147443)
,p_button_sequence=>20
,p_button_plug_id=>wwv_flow_api.id(65475439914551752046)
,p_button_name=>'ACTIVATE_DRAG_N_DROP'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight:t-Button--gapRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Activate Drag''n''Drop'
,p_button_position=>'EDIT'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-arrows'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(26106860203103147444)
,p_button_sequence=>30
,p_button_plug_id=>wwv_flow_api.id(65475439914551752046)
,p_button_name=>'SAVE_SORTORDER'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight:t-Button--gapRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save new Sort Order'
,p_button_position=>'EDIT'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-check'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(25648618838509817147)
,p_name=>'P1_ITEM_SORT_ORDER'
,p_item_sequence=>20
,p_item_plug_id=>wwv_flow_api.id(65475439656729752043)
,p_use_cache_before_default=>'NO'
,p_display_as=>'NATIVE_HIDDEN'
,p_is_persistent=>'N'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'N'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(26480805376659220243)
,p_name=>'P1_DASHBOARD_COUNTS'
,p_item_sequence=>10
,p_item_plug_id=>wwv_flow_api.id(26480805404841220244)
,p_use_cache_before_default=>'NO'
,p_prompt=>'Dashboard Counts'
,p_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    COUNT(DISTINCT DASHBOARD_IDENT)',
'FROM',
'    T_DASHBOARD_ITEMS'))
,p_source_type=>'QUERY'
,p_display_as=>'NATIVE_DISPLAY_ONLY'
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
,p_attribute_02=>'VALUE'
,p_attribute_04=>'Y'
,p_attribute_05=>'PLAIN'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475439742029752044)
,p_name=>'P1_DASHBOARD_IDENT'
,p_item_sequence=>10
,p_item_plug_id=>wwv_flow_api.id(65475439656729752043)
,p_use_cache_before_default=>'NO'
,p_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'CASE WHEN UPPER(:APP_USER) = UPPER(''ronnyweiss@outlook.com'') THEN ',
'    RETURN 1;',
'ELSE ',
'    RETURN :APP_SESSION;',
'END CASE;'))
,p_source_type=>'FUNCTION_BODY'
,p_source_language=>'PLSQL'
,p_display_as=>'NATIVE_HIDDEN'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(65475441114191752058)
,p_name=>'Refresh Dashboard on Dialog Closed - Create'
,p_event_sequence=>10
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(65475440084682752047)
,p_bind_type=>'bind'
,p_bind_event_type=>'apexafterclosedialog'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(65475441261681752059)
,p_event_id=>wwv_flow_api.id(65475441114191752058)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_REFRESH'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(65475439656729752043)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(65475441339770752060)
,p_name=>'Refresh Dashboard on Dialog Closed - Edit'
,p_event_sequence=>20
,p_triggering_element_type=>'REGION'
,p_triggering_region_id=>wwv_flow_api.id(65475439656729752043)
,p_bind_type=>'bind'
,p_bind_event_type=>'apexafterclosedialog'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(65475441415705752061)
,p_event_id=>wwv_flow_api.id(65475441339770752060)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_REFRESH'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(65475439656729752043)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25648618558404817144)
,p_name=>'Refresh Dashboard'
,p_event_sequence=>30
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(25648618469829817143)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25648618603870817145)
,p_event_id=>wwv_flow_api.id(25648618558404817144)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_REFRESH'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(65475439656729752043)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25648618891624817148)
,p_name=>'On Reorder Dashboard Items'
,p_event_sequence=>40
,p_triggering_element_type=>'REGION'
,p_triggering_region_id=>wwv_flow_api.id(65475439656729752043)
,p_bind_type=>'bind'
,p_bind_event_type=>'PLUGIN_APEX.BI.DASHBOARD.D3|REGION TYPE|sortorder'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25648619018677817149)
,p_event_id=>wwv_flow_api.id(25648618891624817148)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_SET_VALUE'
,p_affected_elements_type=>'ITEM'
,p_affected_elements=>'P1_ITEM_SORT_ORDER'
,p_attribute_01=>'JAVASCRIPT_EXPRESSION'
,p_attribute_05=>'this.data'
,p_attribute_09=>'Y'
,p_wait_for_result=>'Y'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(26106860417894147446)
,p_name=>'Enable Resort'
,p_event_sequence=>50
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(26106860090760147443)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26106860501513147447)
,p_event_id=>wwv_flow_api.id(26106860417894147446)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'Y'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(65475439656729752043)
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'const id = this.affectedElements[0].id;',
'',
'apex.region(id).enableSort();'))
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26106861133770147453)
,p_event_id=>wwv_flow_api.id(26106860417894147446)
,p_event_result=>'TRUE'
,p_action_sequence=>20
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_HIDE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(26106860090760147443)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26106861186430147454)
,p_event_id=>wwv_flow_api.id(26106860417894147446)
,p_event_result=>'TRUE'
,p_action_sequence=>30
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_SHOW'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(26106860203103147444)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26227722455072591651)
,p_event_id=>wwv_flow_api.id(26106860417894147446)
,p_event_result=>'TRUE'
,p_action_sequence=>40
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_DISABLE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(25648618469829817143)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26227722500821591652)
,p_event_id=>wwv_flow_api.id(26106860417894147446)
,p_event_result=>'TRUE'
,p_action_sequence=>60
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_DISABLE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(65475440084682752047)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(26106860687181147449)
,p_name=>'Disable Resort'
,p_event_sequence=>60
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(26106860203103147444)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26106860844413147450)
,p_event_id=>wwv_flow_api.id(26106860687181147449)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(65475439656729752043)
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'const id = this.affectedElements[0].id;',
'',
'apex.region(id).disableSort();'))
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26106860950832147451)
,p_event_id=>wwv_flow_api.id(26106860687181147449)
,p_event_result=>'TRUE'
,p_action_sequence=>20
,p_execute_on_page_init=>'Y'
,p_action=>'NATIVE_HIDE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(26106860203103147444)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26106861031898147452)
,p_event_id=>wwv_flow_api.id(26106860687181147449)
,p_event_result=>'TRUE'
,p_action_sequence=>40
,p_execute_on_page_init=>'Y'
,p_action=>'NATIVE_SHOW'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(26106860090760147443)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26227722679695591653)
,p_event_id=>wwv_flow_api.id(26106860687181147449)
,p_event_result=>'TRUE'
,p_action_sequence=>50
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_ENABLE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(65475440084682752047)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26227722784093591654)
,p_event_id=>wwv_flow_api.id(26106860687181147449)
,p_event_result=>'TRUE'
,p_action_sequence=>60
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_ENABLE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(25648618469829817143)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25648619115827817150)
,p_event_id=>wwv_flow_api.id(26106860687181147449)
,p_event_result=>'TRUE'
,p_action_sequence=>70
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_EXECUTE_PLSQL_CODE'
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'PKG_DASHBOARD_MGMT.STORE_NEW_ITEM_ORDER(',
'    P_IN_DASHBOARD_IDENT   => :P1_DASHBOARD_IDENT,',
'    P_IN_ITEMS             => :P1_ITEM_SORT_ORDER',
');'))
,p_attribute_02=>'P1_DASHBOARD_IDENT,P1_ITEM_SORT_ORDER'
,p_attribute_05=>'PLSQL'
,p_wait_for_result=>'Y'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(26227723643281591663)
,p_process_sequence=>10
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Cleanup old Session Dashboard'
,p_process_sql_clob=>'DELETE FROM T_DASHBOARD_ITEMS WHERE DASHBOARD_IDENT != 1;'
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
,p_process_when=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    1',
'FROM',
'    DUAL',
'WHERE',
'    50 <= (',
'        SELECT',
'            COUNT(*)',
'        FROM',
'            T_DASHBOARD_ITEMS',
'    )',
'AND UPPER(:APP_USER) = UPPER(''ronnyweiss@outlook.com'')'))
,p_process_when_type=>'EXISTS'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(26137089821654184943)
,p_process_sequence=>20
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Add default Dashboard to Session'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'INSERT INTO T_DASHBOARD_ITEMS (',
'    DASHBOARD_IDENT,',
'    ITEM_TITLE,',
'    ITEM_WIDTH,',
'    ITEM_HEIGHT,',
'    ITEM_ORDER_NUMBER,',
'    TYPE_ID,',
'    ATTRIBUTE_01_C,',
'    ATTRIBUTE_01',
')',
'    ( SELECT',
'        :APP_SESSION,',
'        ITEM_TITLE,',
'        ITEM_WIDTH,',
'        ITEM_HEIGHT,',
'        ITEM_ORDER_NUMBER,',
'        TYPE_ID,',
'        ATTRIBUTE_01_C,',
'        ATTRIBUTE_01',
'    FROM',
'        T_DASHBOARD_ITEMS',
'    WHERE',
'        DASHBOARD_IDENT = 1',
'    );'))
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
,p_process_when=>'UPPER(:APP_USER) != UPPER(''ronnyweiss@outlook.com'')'
,p_process_when_type=>'EXPRESSION'
,p_process_when2=>'PLSQL'
,p_process_is_stateful_y_n=>'Y'
);
wwv_flow_api.component_end;
end;
/
