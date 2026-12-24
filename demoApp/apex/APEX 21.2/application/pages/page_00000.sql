prompt --application/pages/page_00000
begin
--   Manifest
--     PAGE: 00000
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
 p_id=>0
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'Global Page - Desktop'
,p_step_title=>'Global Page - Desktop'
,p_autocomplete_on_off=>'OFF'
,p_page_template_options=>'#DEFAULT#'
,p_protection_level=>'D'
,p_last_updated_by=>'RONNYWEISS@OUTLOOK.COM'
,p_last_upd_yyyymmddhh24miss=>'20210122111336'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(26940689404588559110)
,p_name=>'Add Floating Button Menu'
,p_event_sequence=>10
,p_bind_type=>'bind'
,p_bind_event_type=>'ready'
,p_display_when_type=>'CURRENT_PAGE_IN_CONDITION'
,p_display_when_cond=>'-1,9999'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26940689873399559112)
,p_event_id=>wwv_flow_api.id(26940689404588559110)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'PLUGIN_APEX.FLOATING.BUTTON.MENU'
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "refresh": 0,',
'  "btnColor": "#F44336",',
'  "btnIcon": "fa-plus",',
'  "btnIconColor": "white",',
'  "btnIconHover": "fa-close",',
'  "btnPositionBottom": "45px",',
'  "btnPositionRight": "45px",',
'  "btnRippleColor": "#F44336",',
'  "linkTargetBlank": true,',
'  "rippleEffect": true',
'}'))
,p_attribute_02=>'floating-menu'
,p_attribute_04=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    /* icon of the float button when closed - only first row is used */',
'    ''fa-users-chat'' AS BTN_ICON,',
'    /* color of the float button - only first row is used */',
'    DECODE(:APP_PAGE_ID,101,''#505f6d'',''linear-gradient(60deg, hsl('' || ROUND(MOD((TRUNC(SYSDATE) - SYSDATE) * 1000000,350)) ||'', 79%, 45%), hsl('' || ROUND(MOD((TRUNC(SYSDATE) - SYSDATE) * 1000000,350))||'', 60%, 45%))'') AS BTN_COLOR,',
'    /* color of the float button ripple - only first row is used */',
'    DECODE(:APP_PAGE_ID,101,''#505f6d'',''hsl('' || ROUND(MOD((TRUNC(SYSDATE) - SYSDATE) * 1000000,350)) ||'', 79%, 45%)'') AS BTN_RIPPLE_COLOR,',
'    /* color of the float button icon - only first row is used */',
'    ''white'' AS BTN_ICON_COLOR,',
'    /* icon of the float button when opened - only first row is used */',
'    ''fa-close'' AS BTN_ICON_HOVER,',
'    /* position from bottom of body - only first row is used */',
'    ''30px'' AS BTN_POSITION_BOTTOM,',
'    /* position from right of body - only first row is used */',
'    ''30px'' AS BTN_POSITION_RIGHT,',
'    /* icon of the item in list */',
'    CASE ROWNUM',
'      WHEN 1 THEN ''fa-tree''',
'      WHEN 2 THEN ''fa-twitter''',
'      WHEN 3 THEN ''fa-github''',
'      WHEN 4 THEN ''https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Instagram_logo_2016.svg/132px-Instagram_logo_2016.svg.png''',
'      WHEN 5 THEN ''fa-linkedin''',
'      ELSE NULL',
'    END AS ITEM_ICON,',
'    /* text of the item in list */',
'    CASE ROWNUM',
'      WHEN 1 THEN ''Linktree''',
'      WHEN 2 THEN ''Twitter''',
'      WHEN 3 THEN ''gitHub''',
'      WHEN 4 THEN ''Instagram''',
'      WHEN 5 THEN ''LinkedIn''',
'      ELSE NULL',
'    END AS ITEM_TEXT,',
'    /* text color of the item in list */',
'    ''white'' AS ITEM_TEXT_COLOR,',
'    /* text background color of the item in list */',
'    ''#303030'' AS ITEM_TEXT_BACKGROUND,',
'    /* link of the item in list */',
'    CASE ROWNUM',
'      WHEN 1 THEN ''https://linktr.ee/ronny.weiss''',
'      WHEN 2 THEN ''https://twitter.com/ronny_weiss_'' ',
'      WHEN 3 THEN ''https://github.com/RonnyWeiss''',
'      WHEN 4 THEN ''https://www.instagram.com/ronnyweiss_/''',
'      WHEN 5 THEN ''https://www.linkedin.com/in/ronny-wei%C3%9F-12b503185/''',
'      ELSE NULL',
'    END AS ITEM_LINK,',
'    /* open link as in new tab */',
'    1 AS ITEM_LINK_BANK,',
'    /* color of the item in list */',
'    CASE ROWNUM',
'      WHEN 1 THEN ''#00dc9e''',
'      WHEN 2 THEN ''#1DA1F2''',
'      WHEN 3 THEN ''black''',
'      WHEN 4 THEN ''white''',
'      WHEN 5 THEN ''#2867b2''',
'      ELSE NULL',
'    END AS ITEM_COLOR,',
'    /* icon color of the item in list */',
'    CASE ROWNUM',
'      WHEN 4 THEN ''black''',
'      ELSE ''white''',
'    END AS ITEM_ICON_COLOR',
'FROM',
'    DUAL CONNECT BY ROWNUM <= 5'))
,p_attribute_05=>'Y'
);
wwv_flow_api.component_end;
end;
/
