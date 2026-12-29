import React from "react";
import { Outlet } from "react-router-dom";
import SubscriptionBanner from "../component/SubscriptionBanner";

const Layout = () => {
    return (
        <>
            <Outlet />
            <SubscriptionBanner />
        </>
    );
}

export default Layout
