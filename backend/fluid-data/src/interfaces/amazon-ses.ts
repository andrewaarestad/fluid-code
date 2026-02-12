import {Alert} from '../models/database/alert';
import {User} from '../models/database/user';

const aws = require('aws-sdk');
aws.config.update({
  accessKeyId: process.env.AWS_SES_KEY,
  secretAccessKey: process.env.AWS_SES_SECRET,
  region: process.env.AWS_SES_REGION
});

const ses = new aws.SES({apiVersion: '20101201'});

enum MessageType {
  Text, Html
}

export class AmazonSES {


  public static sendAlertNotificationEmail(recipient: User, alert: Alert) {

    const subject = 'FLUID Alert';

    let body = '<div style="margin: auto;border: 1px solid black; padding: 10px;"><img src="https://s3.amazonaws.com/fluid-public/splash%40256.png"/></div>';
    body += '<p><b>Type of Alert:</b> ' + alert.typeDescription + '</p>';
    body += '<p><b>Alert Name:</b> ' + alert.name + '</p>';
    body += '<p><b>Meter Name:</b> ' + alert.loadedMeter.name + '</p>';
    body += '<p><b>Day/Time of Alert:</b> ' + new Date() + '</p>';

    return sendEmail(subject, body, 'alerts@fluidwatermeter.com', recipient.email, MessageType.Html);

  }


  public static sendAlertNotificationEmailOld(recipient: User, alert: Alert) {

    const subject = 'FLUID Alert';

    const body = 'Hello,\n\nThis email is to notify you that your FLUID Alert ' + alert.name + ' was triggered.';

    return sendEmail(subject, body, 'alerts@fluidwatermeter.com', recipient.email, MessageType.Text);

  }


}


/**
 *
 * @param subject {String}  Subject text
 * @param message {String}  Body text
 * @param fromEmail {String}  Body text
 * @param recipientEmails {Array | String}  email address(es) to receive email
 * @param messageType {MessageType}  Text or HTML
 * @returns {*}
 */
function sendEmail(subject: string, message: string, fromEmail: string, recipientEmails: string | Array<string>, messageType: MessageType): Promise<any> {
  if (recipientEmails === null || recipientEmails === undefined) {
    return Promise.reject({code: 500, error: 'No emails specified.'});
  } else if (process.env.IS_TEST_ENV === 'true') {
    // Skip email send for automated testing
    return Promise.resolve();
  } else {
    if (typeof recipientEmails === 'string') {
      recipientEmails = [recipientEmails];
    }
    return new Promise((resolve, reject) => {
      const bodyData = (messageType === MessageType.Text) ? {
        Text: {
          Data: message
        }
      } : {
        Html: {
          Data: message
        }
      };
      const messageData = {
        Source: fromEmail,
        Destination: {
          ToAddresses: recipientEmails
        },
        Message: {
          Subject: {
            Data: subject
          },
          Body: bodyData
        }
      };
      ses.sendEmail(messageData, (err: Error, data: any) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      });
    });
  }
}
