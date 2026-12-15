import { Kafka } from "kafkajs";

// export const kafka = new Kafka({
//   clientId: "gshop",
//   brokers: ["localhost:9092"], // Use brokers url like confluent cloud or any other kafka cluster url
//   ssl: true,
//   sasl: {
//     mechanism: "plain",
//     username: "gshop",
//     password: "gshop-secret",
//   }
// });

export const kafka = new Kafka({
  clientId: "gshop",
  brokers: ["localhost:9092"],
});

// --topic users-events