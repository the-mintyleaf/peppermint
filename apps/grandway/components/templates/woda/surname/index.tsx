/* eslint-disable react/no-unescaped-entities */
"use client";
import { useContext } from "react";
//mantine
import { Center, Paper, SimpleGrid, Space, Text } from "@peppermint/ui";
//styles
import classes from "./surname.module.css";
//pageprops
import { configPageProps } from "../../templateprops";
//context
import { ContextEditor } from "@/components/layout/editor/editor.context";
import { PageGap } from "@/components/templates/PageGap";
import { LETTER_PAGE_GAPS } from "@/modules/documents/utils/pageLayout";
import { wodaTextProps, wodaTitleProps } from "../wodaProps";
import { WodaReferenceHeader } from "../WodaReferenceHeader";
import { FormHandler } from "@/components/framework/FormHandler";

export function TemplateSurname() {
  // * DEFINITION

  const form = FormHandler.useForm();

  // * PRE STATES

  // * STATES

  // * CONTEXT

  const { state, dispatch } = useContext(ContextEditor.Context);
  const { details } = state;

  // * PRELOAD

  // * FUNCTIONS

  // * COMPONENTS

  const propsText = wodaTextProps;
  const propsTitle = wodaTitleProps;

  const guardian_father = {
    name: form.values?.applicant_father_name,
    relationship: "Father",
    honorific: form.values?.applicant_father_honorific,
  };
  const guardian_mother = {
    name: form.values?.applicant_mother_name,
    relationship: "Mother",
    honorific: form.values?.applicant_mother_honorific,
  };

  return (
    <>
      <Paper p=".8in" className={classes.root} {...configPageProps}>
        <PageGap position="top" defaults={LETTER_PAGE_GAPS} />
        <WodaReferenceHeader values={form.values} />
        <Text
          {...propsTitle}
          lh="22px"
          ta="center"
          td="underline"
          fw={600}
          tt="uppercase"
        >
          SURNAME VERIFICATION
          <br /> To Whom It May Concern
        </Text>

        <Space h=".35in" />

        <Text
          style={{
            textAlign: "justify",
          }}
          {...propsText}
          lh=".27in"
          size="15.4px"
        >
          This is to certify that{" "}
          <b>
            {form.values?.applicant_honorific} {form.values?.applicant_name}
          </b>
          , {form.values?.applicant_gender == "Male" ? "son" : "daughter"} of{" "}
          <b>
            {guardian_father.honorific} {guardian_father.name}
          </b>{" "}
          and{" "}
          <b>
            {guardian_mother.honorific} {guardian_mother.name}
          </b>
          , a permanent resident of{" "}
          <b>{form.values?.applicant_permanent_address}</b> is dissimilar to{" "}
          {form.values?.applicant_surname_reference}{" "}
          <b>{form.values?.applicant_surname}</b> and{" "}
          <b>{form.values?.applicant_parents_surname}</b> respectively. In
          Nepal, <b>{form.values?.applicant_surname}</b> can be written as{" "}
          <b>{form.values?.applicant_parents_surname}</b> legally. All mentioned
          surnames are identical and belong to the same family members.
        </Text>

        <Space h=".35in" />

        <Space h="1.2in" />

        <SimpleGrid cols={2}>
          <div />

          <div
            style={{
              paddingLeft: ".7in",
            }}
          >
            <div
              style={{
                display: "block",
                borderBottom: "2px dotted black",
                width: 200,
                margin: "auto",
              }}
            />

            <Text {...propsText} size="15.4px" fw={600} ta="center" mt=".04in">
              {form.values?.spokesperson_name}
            </Text>
            <Text {...propsText} size="15.4px" fw={600} ta="center">
              {form.values?.spokesperson_post}
            </Text>
            {form.values?.spokesperson_contact && (
              <Text {...propsText} size="15.4px" fw={600} ta="center">
                Contact No.: {form.values?.spokesperson_contact}
              </Text>
            )}
          </div>
        </SimpleGrid>
        <PageGap position="bottom" defaults={LETTER_PAGE_GAPS} />
      </Paper>
    </>
  );
}
