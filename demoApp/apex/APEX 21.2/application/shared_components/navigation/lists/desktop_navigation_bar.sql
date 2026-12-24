prompt --application/shared_components/navigation/lists/desktop_navigation_bar
begin
--   Manifest
--     LIST: Desktop Navigation Bar
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_list(
 p_id=>wwv_flow_api.id(64169312852891891949)
,p_name=>'Desktop Navigation Bar'
,p_list_status=>'PUBLIC'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(35510445622798614443)
,p_list_item_display_sequence=>1
,p_list_item_link_text=>'GitHub'
,p_list_item_link_target=>'javascript:window.open(''https://github.com/RonnyWeiss/APEX-Material-BI-Dashboard'', ''_blank'');void(0);'
,p_list_item_icon=>'fa-github'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(35510664376241616077)
,p_list_item_display_sequence=>2
,p_list_item_link_text=>'Donate'
,p_list_item_link_target=>'javascript:window.open(''https://www.paypal.me/RonnyW1'', ''_blank'');void(0);'
,p_list_item_icon=>'fa-coffee'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(35511232288020621331)
,p_list_item_display_sequence=>4
,p_list_item_link_text=>'Privacy'
,p_list_item_link_target=>'f?p=103428:36:&SESSION.::&DEBUG.::::'
,p_list_item_icon=>'fa-lock-check'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(35511348051496630925)
,p_list_item_display_sequence=>5
,p_list_item_link_text=>'Imprint'
,p_list_item_link_target=>'f?p=103428:35:&SESSION.::&DEBUG.::::'
,p_list_item_icon=>'fa-envelope-user'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(64169324561473891981)
,p_list_item_display_sequence=>10
,p_list_item_link_text=>'&APP_USER.'
,p_list_item_link_target=>'#'
,p_list_item_icon=>'fa-user'
,p_list_text_02=>'has-username'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(64169325082103891982)
,p_list_item_display_sequence=>20
,p_list_item_link_text=>'---'
,p_list_item_link_target=>'separator'
,p_parent_list_item_id=>wwv_flow_api.id(64169324561473891981)
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(64169325458017891982)
,p_list_item_display_sequence=>30
,p_list_item_link_text=>'Sign Out'
,p_list_item_link_target=>'&LOGOUT_URL.'
,p_list_item_icon=>'fa-sign-out'
,p_parent_list_item_id=>wwv_flow_api.id(64169324561473891981)
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.component_end;
end;
/
