#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { DatabaseStack } from '../lib/stacks/DatabaseStack';
import { CognitoStack } from '../lib/stacks/CognitoStack';
import { SecretsStack } from '../lib/stacks/SecretsStack';
import { ApiStack } from '../lib/stacks/ApiStack';
import { CertStack } from '../lib/stacks/CertStack';
import { HostingStack } from '../lib/stacks/HostingStack';

const app = new cdk.App();

const dbStack = new DatabaseStack(app, 'DatabaseStack');

const secretsStack = new SecretsStack(app, 'SecretsStack');
const cognitoStack = new CognitoStack(app, 'CognitoStack');
const apiStack = new ApiStack(app, 'ApiStack', {
  table: dbStack.table,
  userPool: cognitoStack.userPool,
  plaidClientSecret: secretsStack.plaidClientSecret,
});

const account = process.env.CDK_DEFAULT_ACCOUNT;
const rootDomain = 'quickbudgetpro.dev';
const siteDomain = `www.${rootDomain}`;

const certStack = new CertStack(app, 'CertStack', {
  env: { account, region: 'us-east-1' },
  crossRegionReferences: true,
  rootDomain,
  siteDomain,
});

// 2. Deploy StaticWebsiteStack in us-west-2
new HostingStack(app, 'StaticWebsiteStack', {
  env: { account, region: 'us-west-2' },
  crossRegionReferences: true,
  rootDomain,
  siteDomain,
  certificate: certStack.certificate,
});
