import React from "react";
import { NotificationTemplatesView } from "../NotificationTemplatesView";

export const SmsTemplatesTableView: React.FC = () => (
  <NotificationTemplatesView channel="sms" />
);
