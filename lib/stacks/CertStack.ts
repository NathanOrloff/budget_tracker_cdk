import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';

interface CertStackProps extends cdk.StackProps {
  rootDomain: string;
  siteDomain: string;
}

export class CertStack extends cdk.Stack {
  public readonly certificate: acm.ICertificate;

  constructor(scope: Construct, id: string, props: CertStackProps) {
    super(scope, id, props);

    const zone = route53.HostedZone.fromLookup(this, 'HostedZone', {
      domainName: props.rootDomain,
    });

    this.certificate = new acm.Certificate(this, 'SiteCertificate', {
      domainName: props.siteDomain,
      subjectAlternativeNames: [props.rootDomain],
      validation: acm.CertificateValidation.fromDns(zone),
    });
  }
}
