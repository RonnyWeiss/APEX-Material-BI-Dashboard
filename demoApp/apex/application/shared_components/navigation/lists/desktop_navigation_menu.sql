prompt --application/shared_components/navigation/lists/desktop_navigation_menu
begin
--   Manifest
--     LIST: Desktop Navigation Menu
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
 p_id=>wwv_flow_api.id(64169175051436891840)
,p_name=>'Desktop Navigation Menu'
,p_list_status=>'PUBLIC'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(22611287966064755870)
,p_list_item_display_sequence=>10
,p_list_item_link_text=>'Demo'
,p_list_item_link_target=>'f?p=&APP_ID.:1:&SESSION.::&DEBUG.::::'
,p_list_item_icon=>'fa-dashboard'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(22611366393366338121)
,p_list_item_display_sequence=>20
,p_list_item_link_text=>'What''s possible?'
,p_list_item_link_target=>'f?p=&APP_ID.:1000:&SESSION.::&DEBUG.::::'
,p_list_item_icon=>'fa-plug'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(22611360969882334623)
,p_list_item_display_sequence=>30
,p_list_item_link_text=>'Video Tutorials'
,p_list_item_link_target=>'f?p=&APP_ID.:5:&SESSION.::&DEBUG.::::'
,p_list_item_icon=>'fa-file-video-o'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(22611379245867346427)
,p_list_item_display_sequence=>40
,p_list_item_link_text=>'Backend API Overview'
,p_list_item_link_target=>'f?p=&APP_ID.:4:&SESSION.::&DEBUG.::::'
,p_list_item_icon=>'fa-code'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(33402906428232560296)
,p_list_item_display_sequence=>50
,p_list_item_link_text=>'Download'
,p_list_item_link_target=>'javascript:window.open(''https://github.com/RonnyWeiss/APEX-Material-BI-Dashboard'', ''_blank'');void(0);'
,p_list_item_icon=>'fa-github'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.create_list_item(
 p_id=>wwv_flow_api.id(25297513558027457597)
,p_list_item_display_sequence=>99999
,p_list_item_link_text=>'My other APEX Plug-ins'
,p_list_item_link_target=>'javascript:window.open(''f?p=103428:1:&SESSION.::&DEBUG.::::'', ''_blank'');void(0);'
,p_list_item_icon=>'fa-home'
,p_list_item_current_type=>'TARGET_PAGE'
);
wwv_flow_api.component_end;
end;
/
