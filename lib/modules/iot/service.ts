import { ApiError } from "@/lib/core/api/errors";

export type DeviceStatus = "online" | "offline" | "maintenance";

export type IoTDevice = {
  id: string;
  siteId: string;
  name: string;
  type: "analyzer" | "freezer" | "incubator" | "sensor";
  firmwareVersion: string;
  status: DeviceStatus;
  lastHeartbeatAt?: string;
  createdAt: string;
};

export type DeviceEvent = {
  id: string;
  deviceId: string;
  eventType: "heartbeat" | "alert" | "command_ack";
  payload: unknown;
  createdAt: string;
};

const devices: IoTDevice[] = [];
const deviceEvents: DeviceEvent[] = [];

export function listDevices(filters?: { siteId?: string; status?: DeviceStatus }): IoTDevice[] {
  return devices.filter((device) => {
    if (filters?.siteId && device.siteId !== filters.siteId) {
      return false;
    }

    if (filters?.status && device.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function registerDevice(input: {
  siteId: string;
  name: string;
  type: IoTDevice["type"];
  firmwareVersion: string;
  status?: DeviceStatus;
}): IoTDevice {
  const now = new Date().toISOString();
  const device: IoTDevice = {
    id: crypto.randomUUID(),
    siteId: input.siteId,
    name: input.name,
    type: input.type,
    firmwareVersion: input.firmwareVersion,
    status: input.status ?? "offline",
    createdAt: now,
  };

  devices.push(device);
  return device;
}

export function recordHeartbeat(input: {
  deviceId: string;
  firmwareVersion?: string;
  status?: DeviceStatus;
  payload?: unknown;
}): { device: IoTDevice; event: DeviceEvent } {
  const device = devices.find((item) => item.id === input.deviceId);
  if (!device) {
    throw new ApiError(404, "NOT_FOUND", "Device not found");
  }

  device.lastHeartbeatAt = new Date().toISOString();
  device.status = input.status ?? "online";
  if (input.firmwareVersion) {
    device.firmwareVersion = input.firmwareVersion;
  }

  const event: DeviceEvent = {
    id: crypto.randomUUID(),
    deviceId: device.id,
    eventType: "heartbeat",
    payload: input.payload ?? { ok: true },
    createdAt: new Date().toISOString(),
  };

  deviceEvents.push(event);
  return { device, event };
}

export function listDeviceEvents(deviceId?: string): DeviceEvent[] {
  return deviceEvents.filter((event) => !deviceId || event.deviceId === deviceId);
}
